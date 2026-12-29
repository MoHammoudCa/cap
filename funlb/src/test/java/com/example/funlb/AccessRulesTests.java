package com.example.funlb;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpMethod;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

/** Who can do what, checked through the real endpoints. */
@SpringBootTest
@AutoConfigureMockMvc
class AccessRulesTests {

    @Autowired
    MockMvc mvc;
    @Autowired
    ObjectMapper json;

    record Person(String id, String token, String email) {}

    Person ana, omar;

    @BeforeEach
    void twoPeople() throws Exception {
        ana = signUp();
        omar = signUp();
    }

    Person signUp() throws Exception {
        String email = UUID.randomUUID() + "@test.com";
        JsonNode r = body(call("POST", "/api/auth/signup", null,
                "{\"name\":\"T\",\"email\":\"" + email + "\",\"password\":\"Passw0rd!\",\"role\":\"ADMIN\"}"), 200);
        assertThat(r.get("role").asText()).isEqualTo("USER");
        return new Person(r.get("id").asText(), r.get("token").asText(), email);
    }

    MockHttpServletResponse call(String method, String url, Person who, String body) throws Exception {
        var req = request(HttpMethod.valueOf(method), url);
        if (who != null) req.header("Authorization", "Bearer " + who.token());
        if (body != null) req.contentType("application/json").content(body);
        return mvc.perform(req).andReturn().getResponse();
    }

    int status(String method, String url, Person who, String body) throws Exception {
        return call(method, url, who, body).getStatus();
    }

    JsonNode body(MockHttpServletResponse r, int expected) throws Exception {
        assertThat(r.getStatus()).as(r.getContentAsString()).isEqualTo(expected);
        return json.readTree(r.getContentAsString());
    }

    String newEvent(Person who, String date) throws Exception {
        return body(call("POST", "/api/events", who, eventJson("Party", date)), 200).get("id").asText();
    }

    String eventJson(String title, String date) {
        return "{\"title\":\"" + title + "\",\"date\":\"" + date + "\",\"capacity\":5,\"price\":1}";
    }

    @Test
    void visitorsSeeEventsButNoEmailsOrPasswords() throws Exception {
        String event = newEvent(ana, "2099-01-01T10:00:00Z");
        for (String url : new String[]{"/api/events/", "/api/events/" + event, "/api/events/user/" + ana.id(), "/api/users/" + ana.id()}) {
            MockHttpServletResponse r = call("GET", url, null, null);
            assertThat(r.getStatus()).isEqualTo(200);
            assertThat(r.getContentAsString()).doesNotContain("password", "$2a$", ana.email());
        }
        assertThat(status("GET", "/api/likes/count/" + event, null, null)).isEqualTo(200);
        assertThat(status("GET", "/api/attendees/count/" + event, null, null)).isEqualTo(200);
        assertThat(status("GET", "/api/follows/count/" + ana.id(), null, null)).isEqualTo(200);
    }

    @Test
    void visitorsCantChangeAnything() throws Exception {
        String event = newEvent(ana, "2099-01-01T10:00:00Z");
        assertThat(status("POST", "/api/events", null, eventJson("x", "2099-01-01T10:00:00Z"))).isEqualTo(401);
        assertThat(status("PUT", "/api/events/" + event, null, eventJson("x", "2099-01-01T10:00:00Z"))).isEqualTo(401);
        assertThat(status("DELETE", "/api/events/" + event, null, null)).isEqualTo(401);
        assertThat(status("DELETE", "/api/users/" + ana.id(), null, null)).isEqualTo(401);
        assertThat(status("GET", "/api/messages/inbox/" + ana.id(), null, null)).isEqualTo(401);
    }

    @Test
    void onlyTheOrganizerManagesAnEvent() throws Exception {
        String event = newEvent(ana, "2099-01-01T10:00:00Z");
        assertThat(status("PUT", "/api/events/" + event, omar, eventJson("Mine", "2099-01-01T10:00:00Z"))).isEqualTo(403);
        assertThat(status("DELETE", "/api/events/" + event, omar, null)).isEqualTo(403);

        // posting with an existing id makes a new event, the old one stays as it was
        String hijack = eventJson("Mine", "2099-01-01T10:00:00Z").replace("{", "{\"id\":\"" + event + "\",");
        assertThat(body(call("POST", "/api/events", omar, hijack), 200).get("id").asText()).isNotEqualTo(event);
        assertThat(body(call("GET", "/api/events/" + event, null, null), 200).get("title").asText()).isEqualTo("Party");

        String going = "/api/attendees?userId=" + omar.id() + "&eventId=" + event;
        assertThat(status("POST", going, ana, null)).isEqualTo(403);
        assertThat(status("POST", going, omar, null)).isEqualTo(200);
        assertThat(status("POST", "/api/likes?userId=" + omar.id() + "&eventId=" + event, omar, null)).isEqualTo(200);
        assertThat(status("GET", "/api/attendees/event/" + event, omar, null)).isEqualTo(403);
        assertThat(body(call("GET", "/api/attendees/event/" + event, ana, null), 200)).hasSize(1);
        assertThat(body(call("GET", "/api/attendees/user/" + omar.id() + "/upcoming", omar, null), 200)).hasSize(1);
        assertThat(status("GET", "/api/attendees/user/" + omar.id() + "/upcoming", ana, null)).isEqualTo(403);
        assertThat(status("DELETE", going, ana, null)).isEqualTo(204);
        assertThat(status("POST", going, omar, null)).isEqualTo(200);

        assertThat(status("PUT", "/api/events/" + event, ana, eventJson("New name", "2099-01-01T10:00:00Z"))).isEqualTo(200);
        assertThat(status("DELETE", "/api/events/" + event, ana, null)).isEqualTo(204);
        assertThat(status("GET", "/api/events/" + event, null, null)).isEqualTo(404);
    }

    @Test
    void profilesBelongToTheirOwner() throws Exception {
        String edit = "{\"name\":\"New\",\"role\":\"ADMIN\",\"email\":\"" + ana.email() + "\",\"profilePicture\":\"p\"}";
        assertThat(status("PUT", "/api/users/" + ana.id(), omar, edit)).isEqualTo(403);
        assertThat(status("DELETE", "/api/users/" + ana.id(), omar, null)).isEqualTo(403);
        JsonNode me = body(call("PUT", "/api/users/" + omar.id(), omar, edit), 200);
        assertThat(me.get("name").asText()).isEqualTo("New");
        assertThat(me.get("role").asText()).isEqualTo("USER");
        assertThat(me.get("email").asText()).isEqualTo(omar.email());
    }

    @Test
    void messagesArePrivateAndSentAsYourself() throws Exception {
        // omar tries to write as ana, it still goes out as omar
        String fake = "{\"senderId\":\"" + ana.id() + "\",\"recipientId\":\"" + ana.id() + "\",\"title\":\"hi\",\"content\":\"x\"}";
        JsonNode sent = body(call("POST", "/api/messages", omar, fake), 200);
        assertThat(sent.at("/sender/id").asText()).isEqualTo(omar.id());
        String read = "/api/messages/" + sent.get("id").asText() + "/read";
        assertThat(status("GET", "/api/messages/inbox/" + ana.id(), omar, null)).isEqualTo(403);
        assertThat(status("PUT", read, omar, null)).isEqualTo(404);
        assertThat(body(call("GET", "/api/messages/inbox/" + ana.id(), ana, null), 200)).hasSize(1);
        assertThat(status("PUT", read, ana, null)).isEqualTo(200);
        assertThat(call("GET", "/api/messages/unread-count/" + ana.id(), ana, null).getContentAsString()).isEqualTo("0");
    }

    @Test
    void followsAndLoginStillWork() throws Exception {
        String follow = "{\"followerId\":\"" + omar.id() + "\",\"followedId\":\"" + ana.id() + "\"}";
        assertThat(status("POST", "/api/follows", ana, follow)).isEqualTo(403);
        assertThat(status("POST", "/api/follows", omar, follow)).isEqualTo(200);
        // ana can remove a follower
        assertThat(status("DELETE", "/api/follows?followerId=" + omar.id() + "&followedId=" + ana.id(), ana, null)).isEqualTo(204);

        String login = "{\"email\":\"" + ana.email() + "\",\"password\":\"%s\"}";
        assertThat(status("POST", "/api/auth/signin", null, login.formatted("Passw0rd!"))).isEqualTo(200);
        assertThat(status("POST", "/api/auth/signin", null, login.formatted("nope"))).isEqualTo(401);
        assertThat(status("POST", "/api/auth/signin", null, "{\"email\":\"notifier@funlb.invalid\",\"password\":\"-\"}")).isEqualTo(401);
    }
}
