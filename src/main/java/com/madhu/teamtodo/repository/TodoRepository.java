package com.madhu.teamtodo.repository;

import com.madhu.teamtodo.model.Todo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TodoRepository extends JpaRepository<Todo, Long> {

    List<Todo> findByProjectId(Long projectId);

    List<Todo> findByCreatedById(Long userId);

    List<Todo> findByCreatedByIdOrAssignedToId(Long createdById, Long assignedToId);

    @Query("SELECT t FROM Todo t WHERE t.project.id = :projectId AND " +
           "(LOWER(t.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(t.category) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(t.assignedTo.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(t.assignedTo.username) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<Todo> searchByBroadQueryInProject(@Param("projectId") Long projectId, @Param("query") String query);
}