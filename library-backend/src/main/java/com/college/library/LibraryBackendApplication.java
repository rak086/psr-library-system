package com.college.library;

import com.college.library.entity.Book;
import com.college.library.entity.Role;
import com.college.library.entity.User;
import com.college.library.repository.BookRepository;
import com.college.library.repository.UserRepository;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class LibraryBackendApplication {
	public static void main(String[] args) {
		SpringApplication.run(LibraryBackendApplication.class, args);
	}

	@Bean
	public ApplicationRunner dataSeeder(UserRepository userRepository, BookRepository bookRepository) {
		return args -> {
			if (userRepository.count() == 0) {
				User admin = new User();
				admin.setName("Admin Librarian");
				admin.setEmail("admin@college.edu");
				admin.setPassword("admin123");
				admin.setRole(Role.LIBRARIAN);
				admin.setDepartment("Library");
				userRepository.save(admin);

				User user = new User();
				user.setName("John Doe");
				user.setEmail("john.student@college.edu");
				user.setPassword("password");
				user.setRole(Role.STUDENT);
				user.setDepartment("Computer Science");
				userRepository.save(user);

				User faculty = new User();
				faculty.setName("Prof. Smith");
				faculty.setEmail("smith.faculty@college.edu");
				faculty.setPassword("password");
				faculty.setRole(Role.FACULTY);
				faculty.setDepartment("Physics");
				userRepository.save(faculty);
			}

			if (bookRepository.count() == 0) {
				Book b1 = new Book();
				b1.setTitle("Clean Code: A Handbook of Agile Software Craftsmanship");
				b1.setAuthor("Robert C. Martin");
				b1.setIsbn("978-0132350884");
				b1.setCategory("Computer Science");
				b1.setTotalCopies(5);
				b1.setAvailableCopies(5);
				b1.setLocation("Shelf A1");
				bookRepository.save(b1);

				Book b2 = new Book();
				b2.setTitle("Design Patterns: Elements of Reusable Object-Oriented Software");
				b2.setAuthor("Erich Gamma");
				b2.setIsbn("978-0201633610");
				b2.setCategory("Software Engineering");
				b2.setTotalCopies(3);
				b2.setAvailableCopies(3);
				b2.setLocation("Shelf A2");
				bookRepository.save(b2);
                
                Book b3 = new Book();
				b3.setTitle("Introduction to Algorithms");
				b3.setAuthor("Thomas H. Cormen");
				b3.setIsbn("978-0262033848");
				b3.setCategory("Algorithms");
				b3.setTotalCopies(2);
				b3.setAvailableCopies(2);
				b3.setLocation("Shelf B1");
				bookRepository.save(b3);
			}
		};
	}
}
