package com.example.funlb.controller;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.Set;

/** Passes pictures on to imgBB, so its key stays on the server and out of the browser. */
@RestController
@RequestMapping("/api/images")
public class ImageController {

    private static final Set<String> ALLOWED = Set.of("image/jpeg", "image/png", "image/gif", "image/webp");

    @Value("${imgbb.key}")
    private String key;

    private final RestClient imgbb = RestClient.create("https://api.imgbb.com/1/upload");

    @PostMapping
    public Map<String, String> upload(@RequestParam("image") MultipartFile image) {
        if (key.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Picture uploads aren't set up");
        }
        if (image.isEmpty() || !ALLOWED.contains(image.getContentType())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Send a JPG, PNG, GIF or WebP picture");
        }
        MultiValueMap<String, Resource> form = new LinkedMultiValueMap<>();
        form.add("image", image.getResource());
        try {
            JsonNode reply = imgbb.post()
                    .uri(uri -> uri.queryParam("key", key).build())
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(form)
                    .retrieve()
                    .body(JsonNode.class);
            return Map.of("url", reply.at("/data/url").asText());
        } catch (RestClientException e) {
            // e's message can contain the address with the key in it, so it isn't passed on
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Picture upload failed");
        }
    }
}
