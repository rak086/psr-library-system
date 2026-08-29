package com.college.library.repository;

import com.college.library.entity.BorrowingRecord;
import com.college.library.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BorrowingRecordRepository extends JpaRepository<BorrowingRecord, Long> {
    List<BorrowingRecord> findByUser(User user);
    List<BorrowingRecord> findByUserAndStatus(User user, BorrowingRecord.Status status);
}
