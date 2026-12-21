package com.waxside.repository;

import com.waxside.entity.Question;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {

    @EntityGraph(attributePaths = {"user"})
    List<Question> findByProductIdOrderByCreatedAtDesc(Long productId);

    /** Admin inbox: unanswered questions first, newest first inside each group. */
    @EntityGraph(attributePaths = {"user", "product"})
    @Query("select q from Question q order by case when q.answerText is null then 0 else 1 end, q.createdAt desc")
    List<Question> findAllForInbox();

    long countByAnswerTextIsNull();
}
