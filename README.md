# Dealership Inventory Management

A full-stack inventory management application designed to help
automotive dealerships manage vehicle inventory, track pricing,
and maintain vehicle records.

Inspired by my experience working at ZAG Motors.

## Tech Stack

- Backend: C#, ASP.NET Core Web API (.NET 10)
- Database: Microsoft SQL Server
- ORM: Entity Framework Core
- Frontend: React (planned)

## Features

- RESTful API supporting vehicle CRUD operations
- SQL Server integration using Entity Framework Core
- Input validation using Data Transfer Objects (DTOs)
- Duplicate VIN prevention and database constraints
- Asynchronous database operations
- HTTP request examples for endpoint testing

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/vehicles | Retrieve all vehicles |
| GET | /api/vehicles/{id} | Retrieve a vehicle by ID |
| POST | /api/vehicles | Add a new vehicle |
| PUT | /api/vehicles/{id} | Update an existing vehicle |
| DELETE | /api/vehicles/{id} | Delete a vehicle |

## Development Roadmap

- ASP.NET Core Web API and SQL Server integration
- CRUD functionality and input validation
- React inventory dashboard
- Frontend and backend integration
- Search, filtering, and inventory analytics
- Testing and deployment
