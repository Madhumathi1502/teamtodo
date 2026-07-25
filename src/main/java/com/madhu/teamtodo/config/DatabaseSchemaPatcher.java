package com.madhu.teamtodo.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Aligns legacy PostgreSQL schema with current JPA entities on startup.
 */
@Component
public class DatabaseSchemaPatcher implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DatabaseSchemaPatcher.class);

    private final JdbcTemplate jdbcTemplate;

    public DatabaseSchemaPatcher(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(ApplicationArguments args) {
        patchTodoTable();
        patchChatMessageTable();
    }

    private void patchTodoTable() {
        try {
            jdbcTemplate.execute("ALTER TABLE todo ADD COLUMN IF NOT EXISTS project_id bigint");

            jdbcTemplate.update("""
                UPDATE todo t
                SET project_id = sub.project_id
                FROM (
                    SELECT DISTINCT ON (t2.id) t2.id AS todo_id, pm.project_id
                    FROM todo t2
                    JOIN project_member pm ON pm.user_id = t2.user_id
                    WHERE t2.project_id IS NULL
                    ORDER BY t2.id, pm.project_id
                ) sub
                WHERE t.id = sub.todo_id
                """);

            jdbcTemplate.update("""
                UPDATE todo
                SET project_id = (SELECT id FROM project ORDER BY id LIMIT 1)
                WHERE project_id IS NULL
                """);
        } catch (Exception e) {
            log.warn("Todo schema patch skipped: {}", e.getMessage());
        }
    }

    private void patchChatMessageTable() {
        try {
            // team_id stores project id; legacy FK to team(id) blocks valid project ids
            jdbcTemplate.execute("ALTER TABLE chat_message DROP CONSTRAINT IF EXISTS fkhfydjpewke0m092i6qxuoqnti");
            jdbcTemplate.execute("ALTER TABLE chat_message DROP CONSTRAINT IF EXISTS fkd3oo2bhroe16913kh5pwtgk3h");
        } catch (Exception e) {
            log.warn("Chat schema patch skipped: {}", e.getMessage());
        }
    }
}
