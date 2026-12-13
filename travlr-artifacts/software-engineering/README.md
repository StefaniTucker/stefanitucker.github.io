
# Enhancement One: Software Engineering and Design

## Travlr Getaways — Customer Reservation Modification

### Artifact Overview

The artifact selected for my CS 499 Computer Science Capstone is Travlr Getaways, a full-stack travel booking application originally developed during my earlier full-stack development coursework. The application allows customers to browse travel packages, create accounts, make reservations, and manage their bookings. It also includes administrative functionality for managing application information.

The customer-facing portion of Travlr uses JavaScript, Node.js, Express, Handlebars, and MongoDB. The application uses separate routes, controllers, and database models to manage customer accounts and reservations.

I completed this enhancement as the first category of my CS 499 Capstone in Software Engineering and Design.

### Original Functionality and Identified Limitation

Before the enhancement, customers could view their reservations and cancel bookings, but they could not change the number of travelers after making a reservation.

This was a functional limitation because a customer's plans might change after a booking was made. A customer who needed to increase or decrease the number of travelers had no way to update that information through the existing reservation page.

**Original Source Files:** [View Original Software Engineering Files](./original/)

### Enhancement Implemented

I enhanced Travlr by adding the ability for customers to modify the number of travelers on an existing reservation.

The enhancement involved three main files:

- `reservations.hbs` — Updated the reservation page to display an edit form and an Update Reservation button for eligible bookings.
- `customer-controller.js` — Added the `editReservation` controller function to validate and process reservation changes.
- `customer-routes.js` — Added a POST route to connect the reservation edit form to the controller.

The new functionality allows a customer to enter an updated traveler count. The server validates that the submitted value is a whole number between 1 and 20. It also checks that the reservation belongs to the currently authenticated customer and that its status is still Booked.

After the checks pass, the server recalculates the reservation total using the stored price per person and the updated traveler count. The updated reservation information is then saved to MongoDB.

Importantly, the application calculates the new total on the server instead of trusting a price submitted by the browser. The edit option is also restricted to eligible booked reservations.

**Enhanced Source Files:** [View Enhanced Software Engineering Files](./enhancement/)

### Why I Selected This Artifact

I selected Travlr because it gave me an opportunity to improve an existing application rather than build an unrelated feature from the beginning. The application already had working customer accounts, reservations, database operations, and cancellation functionality.

This enhancement allowed me to demonstrate how different parts of a full-stack application work together. The reservation page collects the customer's input, the route directs the request, the controller processes the change, and MongoDB stores the updated reservation.

The improvement provides practical value because customers can make changes to their existing bookings without having to cancel and recreate a reservation simply because the number of travelers changes.

### Technical Skills Demonstrated

This enhancement demonstrates my ability to:

- Develop full-stack application functionality using JavaScript, Node.js, Express, Handlebars, and MongoDB.
- Organize application code using separate route and controller responsibilities.
- Create and connect a form to a backend endpoint.
- Validate user input on the server.
- Retrieve and update database records.
- Recalculate reservation totals using stored pricing information.
- Apply authentication, reservation ownership, and booking-status checks to protect reservation updates.
- Debug application errors and correct problems involving project structure and route placement.

### Development Process, Learning, and Challenges

One of the most important things I learned during this enhancement was how routes and controllers work together. The route receives the request and directs it to the appropriate controller function, while the controller contains the logic that processes the request and updates the database.

I initially encountered an issue because I placed route code in the controller file. This caused the application to stop working. I had to review the project structure and move the code into the correct files. This helped me better understand the separation of responsibilities within an Express application.

I also learned why server-side validation is necessary. Browser-side restrictions can be changed by a user. The server therefore needs to validate the submitted information independently.

I checked the feature by successfully updating a reservation and confirming that both the traveler count and total price changed. I also submitted a value of 25 travelers by changing the browser form limit, and the server rejected the invalid value. I confirmed that cancelled reservations display as Cancelled and that the edit form is only available for reservations with Booked status.

The controller includes a reservation ownership condition based on the authenticated customer's ID. I reviewed that logic, although I did not complete a separate test using another customer's account.

### Course Outcomes Alignment

**Course Outcome One: Collaboration and Decision-Making**

This enhancement considers the needs of customers who need to manage their reservations. However, the implementation was completed independently, so this artifact does not provide strong direct evidence of collaboration in a team environment. The customer-facing improvement demonstrates consideration of the needs of the application's intended users.

**Course Outcome Two: Professional Communication**

I demonstrate this outcome by documenting the enhancement, explaining the original limitation, describing the implementation, and presenting the work through my capstone ePortfolio and code review materials.

**Course Outcome Three: Computing Solutions and Problem-Solving**

This enhancement demonstrates my ability to design and implement logic that validates reservation changes, checks eligibility, and recalculates totals while preserving the existing reservation functionality.

**Course Outcome Four: Computing Tools and Implementation**

I used JavaScript, Express routes, controller functions, Handlebars templates, and MongoDB operations to implement a feature that improves the customer experience.

**Course Outcome Five: Security Mindset**

This enhancement demonstrates security practices through server-side input validation, authenticated customer checks, reservation ownership conditions, booked-status restrictions, and server-side price calculation. These controls help prevent invalid or unauthorized changes to reservation information.

### Conclusion

The reservation modification enhancement expanded Travlr by giving customers more control over their existing bookings. It helped me develop a stronger understanding of full-stack application structure, backend development, database updates, validation, and secure handling of user-submitted information.

This project demonstrates my ability to identify a limitation in existing software, plan a practical improvement, and implement a feature that provides value to the application's users.

