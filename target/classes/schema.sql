-- Database: db_bouzicars
CREATE DATABASE db_bouzicars;
GO
USE db_bouzicars;
GO

CREATE TABLE users (
    id INT IDENTITY(1,1) PRIMARY KEY,
    fullname VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    cin_recto_path VARCHAR(255),
    cin_verso_path VARCHAR(255),
    passport_path VARCHAR(255),
    permis_path VARCHAR(255),
    role VARCHAR(20) DEFAULT 'USER',
    is_verified BIT DEFAULT 0,
    loyalty_points INT DEFAULT 0,
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE agence (
    id INT IDENTITY(1,1) PRIMARY KEY,
    city VARCHAR(100) NOT NULL,
    description TEXT,
    address VARCHAR(255) NOT NULL,
    google_map_link VARCHAR(255),
    telephone VARCHAR(20),
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE voiture (
    id INT IDENTITY(1,1) PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    brand VARCHAR(100) NOT NULL,
    matricule VARCHAR(50) NOT NULL UNIQUE,
    kilometrage INT DEFAULT 0,
    capacite INT DEFAULT 4,
    prix_actuel DECIMAL(10,2) NOT NULL,
    prix_reduit DECIMAL(10,2),
    gearbox VARCHAR(20),
    airbag BIT DEFAULT 1,
    bluetooth BIT DEFAULT 1,
    climatisation BIT DEFAULT 1,
    disponible BIT DEFAULT 1,
    image_path VARCHAR(255),
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE reservation (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL FOREIGN KEY REFERENCES users(id),
    voiture_id INT NOT NULL FOREIGN KEY REFERENCES voiture(id),
    fullname VARCHAR(100),
    email VARCHAR(100),
    phone VARCHAR(20),
    date_debut DATETIME NOT NULL,
    date_fin DATETIME NOT NULL,
    ville VARCHAR(100),
    total_price DECIMAL(10,2) NOT NULL,
    order_status VARCHAR(50) DEFAULT 'PENDING',
    special_requests TEXT,
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE documents (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT FOREIGN KEY REFERENCES users(id),
    reservation_id INT FOREIGN KEY REFERENCES reservation(id),
    document_type VARCHAR(50) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255),
    file_size BIGINT,
    uploaded_at DATETIME DEFAULT GETDATE(),
    verified BIT DEFAULT 0
);

CREATE TABLE notifications (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL FOREIGN KEY REFERENCES users(id),
    message TEXT NOT NULL,
    is_read BIT DEFAULT 0,
    type VARCHAR(50),
    created_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE locations (
    id INT IDENTITY(1,1) PRIMARY KEY,
    reservation_id INT FOREIGN KEY REFERENCES reservation(id),
    lat DECIMAL(10,8) NOT NULL,
    lng DECIMAL(11,8) NOT NULL,
    recorded_at DATETIME DEFAULT GETDATE(),
    notes TEXT
);

CREATE TABLE loyalty_transactions (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL FOREIGN KEY REFERENCES users(id),
    points INT NOT NULL,
    reason VARCHAR(255),
    created_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE reviews (
    id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL FOREIGN KEY REFERENCES users(id),
    reservation_id INT NOT NULL FOREIGN KEY REFERENCES reservation(id),
    customer_name VARCHAR(100),
    rating INT CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    shows BIT DEFAULT 0,
    created_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE contact (
    id INT IDENTITY(1,1) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    message TEXT NOT NULL,
    created_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE social_media (
    id INT IDENTITY(1,1) PRIMARY KEY,
    instagram VARCHAR(255),
    facebook VARCHAR(255),
    email VARCHAR(100),
    phone_number VARCHAR(20),
    tiktok VARCHAR(255),
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE()
);
