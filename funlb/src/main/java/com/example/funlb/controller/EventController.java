package com.example.funlb.controller;


import com.example.funlb.entity.Event;
import com.example.funlb.security.CurrentUser;
import com.example.funlb.service.EventService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;
    private final CurrentUser currentUser;

    public EventController(EventService eventService, CurrentUser currentUser) {
        this.eventService = eventService;
        this.currentUser = currentUser;
    }

    @GetMapping("/")
    public List<Event> getAllEvents() {
        return eventService.getAllEvents();
    }


    @GetMapping("/user/{id}")
    public List<Event> getEventByOrganizerId(@PathVariable UUID id) {
        return eventService.getEventsByUser(id);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Event> getEventById(@PathVariable UUID id) {
        Event event = eventService.getEventById(id);
        if (event != null) {
            return ResponseEntity.ok(event);
        }
        return ResponseEntity.notFound().build();
    }

    private void mustOrganize(Event event) {
        currentUser.mustBe(event.getOrganizer() == null ? null : event.getOrganizer().getId());
    }

    @PostMapping
    public ResponseEntity<?> createEvent(@RequestBody Event event) {
        event.setId(null); // an id in the request would overwrite someone else's event
        return ResponseEntity.ok(eventService.createEvent(event, currentUser.id()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Event> updateEvent(@PathVariable UUID id, @RequestBody Event eventDetails) {
        Event event = eventService.getEventById(id);
        if (event == null) {
            return ResponseEntity.notFound().build();
        }
        mustOrganize(event);
        return ResponseEntity.ok(eventService.updateEvent(id, eventDetails));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable UUID id) {
        Event event = eventService.getEventById(id);
        if (event == null) {
            return ResponseEntity.notFound().build();
        }
        mustOrganize(event);
        eventService.deleteEvent(id);
        return ResponseEntity.noContent().build();
    }
}
