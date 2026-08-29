package com.college.library.controller;

import com.college.library.entity.BorrowingRecord;
import com.college.library.service.BorrowingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/borrowing")
@CrossOrigin(origins = "*")
public class BorrowingController {

    @Autowired
    private BorrowingService borrowingService;

    @GetMapping
    public List<BorrowingRecord> getAllRecords() {
        return borrowingService.getAllBorrowingRecords();
    }

    @PostMapping("/issue")
    public ResponseEntity<BorrowingRecord> issueBook(@RequestBody Map<String, Long> payload) {
        Long userId = payload.get("userId");
        Long bookId = payload.get("bookId");
        return ResponseEntity.ok(borrowingService.issueBook(userId, bookId));
    }

    @PostMapping("/return/{recordId}")
    public ResponseEntity<BorrowingRecord> returnBook(@PathVariable Long recordId) {
        return ResponseEntity.ok(borrowingService.returnBook(recordId));
    }

    @PostMapping("/renew/{recordId}")
    public ResponseEntity<BorrowingRecord> renewBook(@PathVariable Long recordId) {
        return ResponseEntity.ok(borrowingService.renewBook(recordId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<BorrowingRecord>> getUserHistory(@PathVariable Long userId) {
        return ResponseEntity.ok(borrowingService.getUserBorrowingHistory(userId));
    }
}
