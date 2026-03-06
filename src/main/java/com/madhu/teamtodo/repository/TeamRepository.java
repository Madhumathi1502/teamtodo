package com.madhu.teamtodo.repository;

import com.madhu.teamtodo.model.Team;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TeamRepository extends JpaRepository<Team, Long> {
    @Query("SELECT t FROM Team t LEFT JOIN FETCH t.users WHERE t.id = :id")
    Team findByIdWithUsers(@Param("id") Long id);
}