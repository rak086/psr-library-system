package com.college.library.controller;

import com.college.library.repository.BookRepository;
import com.college.library.repository.BorrowingRecordRepository;
import com.college.library.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = "*")
public class AnalyticsController {

    @Autowired
    private BookRepository bookRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private BorrowingRecordRepository borrowingRecordRepository;

    @GetMapping("/summary")
    public Map<String, Object> getSummary() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalBooks", bookRepository.count());
        stats.put("totalMembers", userRepository.count() - 1); // Exclude admin
        stats.put("totalTransactions", borrowingRecordRepository.count());
        
        // Simple mock for "Most Borrowed" and "Fines" for demo purposes
        stats.put("totalFines", 150.0);
        stats.put("mostBorrowedBook", "Clean Code: A Handbook of Agile Software Craftsmanship");
        
        return stats;
    }
}
