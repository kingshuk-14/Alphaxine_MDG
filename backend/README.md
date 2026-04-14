# AlphaXine Backend

Spring Boot 3.3.13 REST API application with Java 17, Tomcat 10.1, and MySQL integration.

## Project Setup

### Prerequisites
- Java 17 (OpenJDK)
- Maven 3.8.1+

### Dependencies
- Spring Boot Starters: web, data-jpa
- MySQL Connector/J
- Lombok
- Spring Boot DevTools

### Directory Structure

```
backend/
├── src/
│   ├── main/
│   │   ├── java/com/alphaxine/    # Java source code
│   │   └── resources/              # Application properties and resources
│   │       └── application.yml     # Spring Boot configuration
│   └── test/java/                  # Test classes
├── pom.xml                         # Maven configuration
└── .gitignore                      # Git ignore rules
```

## Getting Started

### 1. Install Dependencies
```bash
mvn clean install
```

### 2. Configure Database
Update `src/main/resources/application.yml` with your database credentials:
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/alphaxine
    username: root
    password: your_password
```

### 3. Run the Application
```bash
# Using Maven
mvn spring-boot:run

# Or build and run JAR
mvn clean package
java -jar target/alphaxine-1.0.0.jar
```

The application will start at `http://localhost:8080/api`

## Development

### Create a New Entity
Create Java classes in `src/main/java/com/alphaxine/`:
- **Entities**: Models representing database tables
- **Repositories**: JPA repositories for database operations
- **Services**: Business logic layer
- **Controllers**: REST endpoints

### Hot Reload
DevTools is configured for automatic restart on code changes. Just save your files!

## Configuration Files

### application.yml
Main Spring Boot configuration file with:
- Database connection settings
- JPA/Hibernate settings
- Server port and context path
- Logging levels

## Building for Production

```bash
mvn clean package -DskipTests
```

This creates `target/alphaxine-1.0.0.jar` ready for deployment.

## Useful Maven Commands

```bash
mvn clean              # Clean build artifacts
mvn compile            # Compile source code
mvn test               # Run tests
mvn package            # Create JAR file
mvn spring-boot:run    # Run application with Spring Boot plugin
mvn lombok:delombok    # Generate code from Lombok annotations
```

## Database Migrations

Use Hibernate's auto-update feature (configured in application.yml):
```yaml
spring:
  jpa:
    hibernate:
      ddl-auto: update  # Options: none, validate, update, create, create-drop
```

For production, set to `validate` and use manual migrations.

## Testing

Create test classes in `src/test/java/`:
```bash
mvn test
```

## Additional Notes

- Java version: 17
- Spring Boot version: 3.3.13
- Tomcat version: 10.1 (embedded)
- API context path: `/api`
- Default port: 8080
