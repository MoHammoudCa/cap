package com.example.funlb.config;

import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * Notifications are sent by a fixed account, and creating an event fails when it's missing.
 * This adds it to a new database. It has no usable password, so nobody can log in as it.
 */
@Configuration
public class NotifierAccount {

    @Bean
    ApplicationRunner addNotifier(JdbcTemplate db) {
        return args -> db.update("""
                insert into users (id, name, email, password, role)
                select cast('12c93775-2273-4b80-8fa7-ac4e03deb396' as uuid), 'FunLB', 'notifier@funlb.invalid', '-', 'USER'
                where not exists (select 1 from users where id = cast('12c93775-2273-4b80-8fa7-ac4e03deb396' as uuid))
                """);
    }
}
