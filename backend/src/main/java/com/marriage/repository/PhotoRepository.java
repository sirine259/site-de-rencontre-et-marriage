package com.marriage.repository;

import com.marriage.entity.Photo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PhotoRepository extends JpaRepository<Photo, Long> {
    List<Photo> findByUserId(Long userId);
    Optional<Photo> findByUserIdAndIsPrimaryTrue(Long userId);
}
