CREATE TABLE books (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    isbn VARCHAR(20) NOT NULL,
    category VARCHAR(100),
    total_copies INT NOT NULL DEFAULT 0,
    available_copies INT NOT NULL DEFAULT 0,
    shelf_location VARCHAR(50),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL,
    CONSTRAINT uk_books_isbn UNIQUE (isbn),
    CONSTRAINT chk_books_copies CHECK (
        total_copies >= 0
        AND available_copies >= 0
        AND available_copies <= total_copies
    )
);

CREATE INDEX idx_books_title ON books (title);
CREATE INDEX idx_books_author ON books (author);
CREATE INDEX idx_books_category ON books (category);
CREATE INDEX idx_books_deleted_at ON books (deleted_at);

CREATE TABLE members (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_members_email UNIQUE (email),
    CONSTRAINT chk_members_status CHECK (status IN ('ACTIVE', 'INACTIVE'))
);

CREATE INDEX idx_members_status ON members (status);

CREATE TABLE book_transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    book_id BIGINT NOT NULL,
    member_id BIGINT NOT NULL,
    issued_at TIMESTAMP NOT NULL,
    due_date DATE NOT NULL,
    returned_at TIMESTAMP NULL,
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_transactions_book FOREIGN KEY (book_id) REFERENCES books (id),
    CONSTRAINT fk_transactions_member FOREIGN KEY (member_id) REFERENCES members (id),
    CONSTRAINT chk_transactions_status CHECK (status IN ('ISSUED', 'RETURNED', 'OVERDUE'))
);

CREATE INDEX idx_transactions_member_id ON book_transactions (member_id);
CREATE INDEX idx_transactions_book_id ON book_transactions (book_id);
CREATE INDEX idx_transactions_status ON book_transactions (status);
CREATE INDEX idx_transactions_active ON book_transactions (member_id, book_id, status);
