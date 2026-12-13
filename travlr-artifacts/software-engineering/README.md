# Enhancement One: Software Engineering & Design

The artifact I chose for my CS 499 ePortfolio is Travlr Getaways. It is a travel booking application that allows customers to look at trips, create accounts, make reservations, and manage their bookings. It also has an admin side for managing the application.

For my first enhancement, I decided to add the ability for customers to edit their existing reservations. Before this change, customers could view and cancel their reservations, but they could not change the number of travelers after making a booking.

I chose Travlr because it gave me an opportunity to work with different parts of a software application. It uses JavaScript, Node.js, Express, Handlebars, and MongoDB. I also thought it would be a good project to improve because it already had working reservation features that I could build on.

For my first enhancement, I added an option that allows customers to change the number of travelers on an existing reservation. I made changes to three files: reservations.hbs, customer.js in the controllers folder, and customer.js in the routes folder. First, I added a form to the reservations page. The form displays the current number of travelers and allows the customer to enter a new number. I also added an Update Reservation button. Next, I created a new function called editReservation in the customer controller. This function takes the new traveler count, checks that it is a whole number between 1 and 20, finds the customer's reservation, and updates it. It also recalculates the total price based on the price per person and the new number of travelers. Finally, I added a POST route so the form could send the information to the controller. I think this improved the application because customers now have more control over their reservations. They do not have to cancel a reservation just because the number of travelers changes.

An outcome was designing and evaluating computing solutions. I had to figure out how to add a new feature without changing how the existing reservation system worked. Another outcome was using tools and techniques to build a solution that provides value. I used the existing Express routes, controller functions, Handlebars templates, and MongoDB model to add the reservation editing feature.

I also worked on the security side of the application. The new controller checks that the reservation belongs to the customer who is logged in and that the reservation is still marked as Booked. This helps prevent customers from changing someone else's reservation or editing a reservation that has already been cancelled. The total price is also calculated on the server instead of trusting a value submitted by the browser.

This enhancement helped me understand how the different parts of a web application work together. Before working on this feature, I did not fully understand the difference between a route and a controller function. I learned that the route receives the request and connects it to the controller, while the controller contains the code that performs the actual work.

I also learned more about server-side validation. At first, I thought the number limits in the form were enough to prevent someone from entering an invalid number. After testing the feature, I learned why the server also needs to check the information because someone can change the HTML in their browser.

I ran into some problems while connecting the new route. I accidentally placed route code in the controller file, which caused the application to stop working. I had to go back through the files and figure out where the code belonged. This helped me understand the project structure better.

I tested the feature by updating a reservation and checking that the traveler count and total price could be changed. I also tested entering 25 travelers by changing the browser's form limit. The server rejected the value because it was over the allowed limit. I cancelled a reservation and confirmed that its status changed to Cancelled. The edit form is only displayed for reservations with a Booked status.

I also reviewed the ownership check in the controller. I have not completed a separate test using another customer's account, but the database query checks the logged-in user's ID before allowing an update. This enhancement helped me learn more about JavaScript, Express, routes, controllers, database updates, and security. I was able to take an existing feature and add something useful to it.
