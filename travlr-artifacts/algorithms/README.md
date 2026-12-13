
# Enhancement Two: Algorithms and Data Structures

### Travlr Getaways: Personalized Trip Recommendations

### Artifact Overview

The artifact selected for this category of my CS 499 Capstone is Travlr Getaways, a full-stack travel booking application originally developed during my earlier coursework. The application allows customers to browse travel packages, search for trips, and make reservations.

The customer-facing application uses JavaScript, Node.js, Express, and Handlebars. MongoDB is used to store trip and reservation information.

I completed this enhancement as the second category of my CS 499 Capstone, focusing on Algorithms and Data Structures.

### Original Functionality and Identified Limitation

Before this enhancement, Travlr allowed customers to search for trips and filter results using information such as category, search terms, and maximum price. The application also sorted trips by their start dates.

Although these features allowed customers to narrow their search, the application did not provide personalized recommendations or rank trips according to how closely they matched an individual's preferences.

**Original Source Files:** [View Original Algorithms Files](./original/)

### Enhancement

I enhanced Travlr by creating a trip recommendation feature that evaluates available travel packages and ranks them based on customer preferences.

The enhancement introduced a new file called `tripRecommendations.js`, which contains the recommendation logic. I also updated the travel controller and travel page to connect the recommendation feature to the customer-facing application.

The recommendation process considers customer preferences such as:

- Preferred trip category.
- Maximum travel budget.
- Preferred travel date.

The algorithm evaluates available trips and removes options that do not meet the selected category or exceed the customer's budget. It then calculates recommendation scores for eligible trips using factors such as budget and start date.

The eligible trips are collected with their calculated scores and sorted so that the highest-scoring recommendations appear first.

The travel controller connects the recommendation logic to the application. The updated travel page provides a way for customers to enter their preferences and view the recommended results.

**Enhanced Source Files:** [View Enhanced Algorithms Files](./enhancement/)

### Why I Selected This Artifact

I selected Travlr for this enhancement because the application already contained search, filtering, and sorting functionality. This provided a foundation for developing a more advanced way to process and organize travel information.

I wanted to improve the customer experience by helping users identify trips that better match their needs instead of requiring them to manually review every available option.

This enhancement demonstrates how algorithms can turn existing application data into more useful results. Instead of simply displaying trips that meet basic search conditions, the recommendation feature evaluates eligible options and ranks them based on multiple factors.

### Technical Skills Demonstrated

This enhancement demonstrates my ability to:

- Work with JavaScript arrays and objects to organize and process trip information.
- Use filtering logic to eliminate trips that do not meet selected requirements.
- Apply conditional statements to evaluate customer preferences.
- Calculate recommendation scores using multiple criteria.
- Sort results based on calculated scores.
- Separate recommendation logic into a reusable utility module.
- Connect algorithmic functionality to an existing controller and customer-facing page.
- Create and run automated tests to check recommendation behavior.

The algorithm requires evaluating available trips before ranking eligible results. Filtering and scoring process the candidate trips, while sorting determines the order of the final recommendations. The amount of processing increases as the number of available trips grows.

### Development Process, Learning, and Challenges

One of the main challenges in this enhancement was determining how to evaluate and compare trips using more than one customer preference. A simple category or price filter could remove unwanted results, but it would not identify which of the remaining trips was the best overall match.

I addressed this by separating the recommendation logic into its own utility file. This made it easier to keep the scoring and ranking operations organized instead of placing all of the logic directly inside the travel controller.

I learned how filtering and sorting can be combined to solve a more complex application problem. Filtering reduces the number of trips that need to be considered, scoring provides a way to compare eligible results, and sorting organizes the recommendations by their calculated scores.

I also created six automated tests for the recommendation feature. All six tests passed. These tests provided a way to check the behavior of the recommendation logic using different inputs.

This enhancement strengthened my understanding of how data structures and algorithms are used in practical applications. It also helped me understand that the usefulness of an algorithm depends on whether it produces results that help solve the user's actual problem.

### Course Outcomes Alignment

**Course Outcome One: Collaboration and Decision-Making**

This enhancement considers the needs of customers by using their selected preferences to organize travel results. The implementation was completed independently, so this artifact does not provide strong direct evidence of team collaboration or collaborative decision-making.

**Course Outcome Two: Professional Communication**

I demonstrate this outcome by documenting the recommendation process, explaining the purpose of the scoring and sorting logic, and presenting the enhancement in my capstone ePortfolio and code review materials.

**Course Outcome Three: Computing Solutions and Algorithmic Principles**

This is the primary outcome demonstrated by this enhancement. I designed and implemented an algorithm that filters available trips, calculates scores based on customer preferences, and sorts recommendations according to their results. The work applies arrays, conditional logic, filtering, scoring, and sorting to solve a practical problem.

**Course Outcome Four: Computing Tools and Implementation**

I used JavaScript, Node.js, Express, the existing Travlr application structure, and automated tests to implement a recommendation feature that improves how customers find travel packages.

**Course Outcome Five: Security Mindset**

Security is not the primary focus of this enhancement. The recommendation feature operates within the existing application, but this specific enhancement does not provide the same direct security evidence as the reservation modification or administrative analytics enhancements.

### Conclusion

The trip recommendation enhancement expanded Travlr beyond basic searching and filtering by introducing a way to evaluate and rank travel packages according to customer preferences.

This project allowed me to apply algorithmic thinking to a practical software development problem. It strengthened my understanding of arrays, filtering, scoring, sorting, modular code organization, and automated testing while demonstrating how algorithms can improve the usefulness of an application.
