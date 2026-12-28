# Ticketing Platform API

A RESTful ticketing API built with NestJS, TypeScript, MongoDB, and Mongoose. The application manages events, ticket categories, and reservations, with validation and stock management.

## Features

- Modular NestJS architecture.
- Event creation, retrieval, update, and deletion.
- Event listing with pagination, search, category, and date filters.
- Ticket categories with price, capacity, and stock.
- Reservation creation and cancellation.
- Automatic ticket stock management.
- DTO validation and MongoDB ObjectId validation.
- HTTP request logging interceptor.
- MongoDB persistence with Mongoose.
- Unit and end-to-end testing with Jest and Supertest.
- Docker and Docker Compose support.

## Tech Stack

- NestJS
- TypeScript
- MongoDB
- Mongoose
- class-validator
- class-transformer
- Jest
- Supertest
- Docker

## Project Structure

```text
backend/
├── src/
│   ├── common/
│   │   ├── interceptors/
│   │   └── pipes/
│   ├── events/
│   │   ├── dto/
│   │   └── schemas/
│   ├── reservations/
│   │   ├── dto/
│   │   └── schemas/
│   ├── app.module.ts
│   └── main.ts
├── test/
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── .env.example
└── package.json
```

## Requirements

- Node.js 24+
- npm
- MongoDB 8+ (for local development)
- Docker Desktop (for containerized execution)

## Environment Variables

Create a `.env` file from the example:

```bash
cp .env.example .env
```

Configure the following variables:

| Variable | Description | Default |
|---|---|---|
| `PORT` | API port | `3000` |
| `MONGODBURI` | MongoDB connection string | `mongodb://127.0.0.1:27019/ticketing` |

## Installation

```bash
npm ci
```

## Running Locally

Start the development server:

```bash
npm run start:dev
```

Build the application:

```bash
npm run build
```

Run the production build:

```bash
npm run start:prod
```

The API is available at:

```text
http://localhost:3000
```

## Docker

Build and start the API and MongoDB:

```bash
docker compose up --build -d
```

Check running containers:

```bash
docker compose ps
```

View API logs:

```bash
docker compose logs -f api
```

Stop the containers:

```bash
docker compose down
```

MongoDB data is persisted in a Docker volume named `mongodb_data`.

To remove containers and the persisted database volume:

```bash
docker compose down -v
```

**Warning:** `docker compose down -v` permanently removes the Compose MongoDB data volume.

## API Endpoints

### Events

| Method | Endpoint | Description |
|---|---|---|
| POST | `/events` | Create an event |
| GET | `/events` | List events |
| GET | `/events/:id` | Get an event |
| PATCH | `/events/:id` | Update an event |
| DELETE | `/events/:id` | Delete an event |

### Reservations

| Method | Endpoint | Description |
|---|---|---|
| POST | `/reservations` | Create a reservation |
| PATCH | `/reservations/:id/cancel` | Cancel a reservation |

## Event Listing

`GET /events` supports the following query parameters:

| Parameter | Description | Default |
|---|---|---|
| `page` | Page number (minimum 1) | `1` |
| `limit` | Results per page (1–100) | `10` |
| `search` | Search events | — |
| `category` | Filter by category | — |
| `startDate` | Start date filter | — |
| `endDate` | End date filter | — |

Example:

```http
GET /events?page=1&limit=10&search=music
```

## Request Examples

### Create an Event

`POST /events`

```json
{
  "title": "Summer Music Festival",
  "description": "An outdoor music festival",
  "date": "2027-07-15T18:00:00.000Z",
  "location": "Agadir, Morocco",
  "ticketCategories": [
    {
      "name": "VIP",
      "price": 500,
      "capacity": 100,
      "stock": 100
    },
    {
      "name": "Standard",
      "price": 200,
      "capacity": 300,
      "stock": 300
    }
  ]
}
```

### Create a Reservation

`POST /reservations`

```json
{
  "eventId": "EVENT_OBJECT_ID",
  "ticketCategoryId": "TICKET_CATEGORY_OBJECT_ID",
  "quantity": 2
}
```

Replace the placeholder IDs with valid MongoDB ObjectIds obtained from an existing event and its ticket categories.

### Cancel a Reservation

`PATCH /reservations/RESERVATION_OBJECT_ID/cancel`

Replace the placeholder with a valid reservation ID.

## Validation and Stock Management

- Event fields are validated using DTOs.
- Events must contain at least one ticket category.
- Ticket category capacity must be at least 1.
- Ticket stock must be non-negative and satisfy the custom stock validator.
- Reservation quantity must be an integer greater than or equal to 1.
- Invalid MongoDB ObjectIds are rejected.
- Reservation creation decreases the available ticket stock.
- Reservation cancellation restores the reserved stock.

## Testing

Run all tests:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Run tests with coverage:

```bash
npm run test:cov
```

Run end-to-end tests:

```bash
npm run test:e2e
```

The current E2E test starts the NestJS application and verifies that GET / returns HTTP 200 and Hello World!. Event and reservation business logic is covered by unit tests.

## License

This project was developed as an individual backend assignment.



