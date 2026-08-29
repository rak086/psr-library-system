package com.college.library.service;

import com.college.library.entity.Book;
import com.college.library.entity.BorrowingRecord;
import com.college.library.entity.Role;
import com.college.library.entity.User;
import com.college.library.repository.BookRepository;
import com.college.library.repository.BorrowingRecordRepository;
import com.college.library.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class BorrowingService {
    @Autowired
    private BorrowingRecordRepository borrowingRecordRepository;
    
    @Autowired
    private BookRepository bookRepository;
    
    @Autowired
    private UserRepository userRepository;

    public BorrowingRecord issueBook(Long userId, Long bookId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        Book book = bookRepository.findById(bookId).orElseThrow(() -> new RuntimeException("Book not found"));

        if (book.getAvailableCopies() <= 0) {
            throw new RuntimeException("Book is not available");
        }

        List<BorrowingRecord> activeRecords = borrowingRecordRepository.findByUserAndStatus(user, BorrowingRecord.Status.BORROWED);
        
        int maxBooks = user.getRole() == Role.FACULTY ? 5 : 3;
        if (activeRecords.size() >= maxBooks) {
            throw new RuntimeException("Maximum borrowing limit reached");
        }

        int daysAllowed = user.getRole() == Role.FACULTY ? 30 : 15;

        BorrowingRecord record = new BorrowingRecord();
        record.setBook(book);
        record.setUser(user);
        record.setIssueDate(LocalDate.now());
        record.setDueDate(LocalDate.now().plusDays(daysAllowed));
        record.setStatus(BorrowingRecord.Status.BORROWED);
        record.setFineAmount(0);

        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepository.save(book);

        return borrowingRecordRepository.save(record);
    }

    public BorrowingRecord returnBook(Long recordId) {
        BorrowingRecord record = borrowingRecordRepository.findById(recordId)
                .orElseThrow(() -> new RuntimeException("Record not found"));

        if (record.getStatus() == BorrowingRecord.Status.RETURNED) {
            throw new RuntimeException("Book already returned");
        }

        record.setReturnDate(LocalDate.now());
        record.setStatus(BorrowingRecord.Status.RETURNED);

        if (LocalDate.now().isAfter(record.getDueDate())) {
            long daysOverdue = ChronoUnit.DAYS.between(record.getDueDate(), LocalDate.now());
            record.setFineAmount(daysOverdue * 5.0); // Rs 5 per day
        }

        Book book = record.getBook();
        book.setAvailableCopies(book.getAvailableCopies() + 1);
        bookRepository.save(book);

        return borrowingRecordRepository.save(record);
    }
    
    public BorrowingRecord renewBook(Long recordId) {
        BorrowingRecord record = borrowingRecordRepository.findById(recordId)
                .orElseThrow(() -> new RuntimeException("Record not found"));

        if (record.getStatus() == BorrowingRecord.Status.RETURNED) {
            throw new RuntimeException("Cannot renew a returned book");
        }
        
        // Extend due date by 15 days
        record.setDueDate(record.getDueDate().plusDays(15));
        return borrowingRecordRepository.save(record);
    }
    
    public List<BorrowingRecord> getUserBorrowingHistory(Long userId) {
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        return borrowingRecordRepository.findByUser(user);
    }

    public List<BorrowingRecord> getAllBorrowingRecords() {
        return borrowingRecordRepository.findAll();
    }
}
