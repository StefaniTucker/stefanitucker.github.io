# Enhancement Three: Databases

### Travlr Getaways: Administrative Reservation Analytics Dashboard

### Artifact Overview

Travlr Getaways is a full-stack travel application that allows customers to browse trips and manage reservations. The application uses Angular and TypeScript for its administrative interface, Node.js and Express for its backend, and MongoDB with Mongoose for data storage.

This enhancement focuses on the database category. I expanded the application’s administrative capabilities by creating a reservation analytics dashboard backed by MongoDB aggregation pipelines. The dashboard gives administrators a summary of reservation activity and a breakdown of booking information by trip.

### Original Functionality

The original application stored trip, user, and reservation information in MongoDB. Mongoose schemas defined the structure of these records and supported relationships between reservations and users.

The original administrative interface allowed administrators to view reservation records, but it did not provide a consolidated analytics view. Administrators had to review individual reservations to understand booking activity, traveler totals, cancellations, and revenue.

The enhancement addressed this limitation by adding database-level aggregation and an administrative dashboard.

### Original Source Files

The original implementation is available in the following folder:

[View Original Source Files](./original/)

### The Enhancement

I created an administrative reservation analytics feature using MongoDB aggregation pipelines.

The backend includes a new endpoint:

`/api/admin/reservation-stats`

The endpoint uses MongoDB aggregation to calculate reservation statistics. The summary includes:

- Total reservations
- Booked reservations
- Cancelled reservations
- Total active travelers
- Total revenue from booked reservations

The aggregation also produces a trip breakdown that groups reservation activity by trip. This allows administrators to compare booking totals, cancellations, traveler counts, and revenue across trips.

I added optional start-date and end-date filters so administrators can narrow the analytics results to a selected date range. The aggregation uses reservation start dates to apply these filters.

The endpoint is protected by authentication and administrator authorization middleware. This prevents non-administrative users from accessing the analytics data.

On the Angular side, I added a service method to request reservation statistics from the backend and an interface to define the structure of the returned data. I also created an administrative analytics component, added its route, and included navigation to the dashboard.

I added a compound database index on reservation start date and status to support queries involving those fields:

`reservationSchema.index({ start: 1, status: 1 });`

### Enhanced Source Files

The enhanced implementation is available in the following folder:

[View Enhanced Source Files](./enhancement/)

### Results and Verification

The dashboard successfully returned reservation statistics from the database during implementation.

The displayed summary included:

- 3 total reservations
- 2 booked reservations
- 1 cancelled reservation
- 2 active travelers
- $1,598 in revenue from booked reservations

I also checked the date filtering behavior using a date range that did not contain the existing reservations. The endpoint returned zero results for that range.

The compound index was added to the reservation schema. I did not conduct a before-and-after performance benchmark, so I cannot claim a measured performance improvement from the index.

### Why I Selected This Artifact

I selected Travlr Getaways because it provided an opportunity to demonstrate how database design and querying support useful application features. The original application already used MongoDB and Mongoose to manage important application data. Building on that foundation allowed me to demonstrate a more advanced use of database functionality.

The analytics dashboard also demonstrates how database operations connect to the backend API and administrative interface. Rather than simply displaying stored records, the enhanced application processes reservation data into information that administrators can use to understand business activity.

### Technical Skills Demonstrated

This enhancement demonstrates the following technical skills:

- MongoDB aggregation pipelines
- Mongoose schema configuration
- Database indexing
- Grouping and summarizing database records
- Filtering records using date ranges
- Node.js and Express API development
- Authentication and administrator authorization
- Angular and TypeScript service integration
- TypeScript interface design
- Connecting backend data to an administrative dashboard

### Development Process, Learning, and Challenges

During development, I worked across the database, backend, and frontend portions of the application. One important part of the process was structuring the aggregation pipeline so that the dashboard could return both a summary and a trip-level breakdown.

I also had to account for the difference between booked and cancelled reservations. Cancelled reservations contribute to cancellation and total reservation counts, but they should not contribute to active traveler totals or booked revenue.

Another challenge was connecting the backend response to the Angular application. The service method and TypeScript interface needed to match the structure returned by the aggregation endpoint so the dashboard could display the information correctly.

I also worked through administrative routing and authorization so the analytics page would be accessible through the intended administrator interface.

This enhancement helped me understand how database queries can do more than retrieve individual records. Aggregation pipelines can transform stored information into meaningful summaries that support application features and business decisions.

### Course Outcomes Alignment

**Course Outcome 1: Collaboration and Team Environments**

This enhancement primarily involved individual development and implementation. It provided an opportunity to make technical decisions about database queries, backend integration, and administrative functionality. It does not directly demonstrate extensive collaboration in a team environment.

**Course Outcome 2: Professional Communication**

The project demonstrates written and visual communication through the organization of the code, the administrative dashboard, and the documentation of the enhancement. The dashboard presents database information in a format that administrators can understand and use.

**Course Outcome 3: Design and Evaluate Computing Solutions**

The aggregation pipeline demonstrates the use of database principles to solve a practical application problem. I designed queries to summarize reservations, group information by trip, distinguish booked and cancelled reservations, and filter results by date range.

**Course Outcome 4: Use Techniques and Tools to Implement Solutions**

This enhancement demonstrates the use of MongoDB, Mongoose, Node.js, Express, Angular, and TypeScript to implement a complete database-driven feature. The backend aggregation results are connected to the administrative interface to provide useful reservation analytics.

**Course Outcome 5: Develop a Security Mindset**

Security was considered by protecting the analytics endpoint with authentication and administrator authorization middleware. This ensures that reservation analytics are restricted to authorized administrators rather than being publicly accessible.

### Conclusion

The database enhancement expanded Travlr Getaways by turning stored reservation records into useful administrative analytics. The MongoDB aggregation pipeline calculates reservation summaries and trip-level statistics, while the backend API and Angular dashboard make those results available through the administrative interface.

This project strengthened my understanding of database aggregation, indexing, API development, and frontend integration. It also demonstrated how database functionality can support practical business needs within a full-stack application.
