# Trivia Time

## Project Overview

Trivia time is a full-stack web app that allows users to create customized multiple-choice trivia quizzes using Gemini API. Users can select their own topic, difficulty level, and 1 - 10 number of questions. After completing a quiz, users receive their score, correct answers, and explanations. The app also stores quiz results in MongoDB, allowing users to track their stats.

## Features

### User Authentication
- User registration and login.
- Secure password hashing using bcrypt.
-Passwords Must be atleast 12 characters in length and cannot exceed 72 bytes   
- Session-based authentication.
- Protected pages accessible only to authenticated users.
- Logout functionality.

### AI Quiz Generation
- Generate quizzes on a topic of the user's choice.
- Select Easy, Medium, or Hard difficulty.
- Generate between 1 and 10 questions.
- AI-generated multiple-choice questions and answer explanations.
- Input validation and API error handling.

### Quiz Results
- Automatic quiz grading.
- Final score calculation.
- Review of correct and incorrect answers.
- Explanations for each question.
- Quiz results saved to MongoDB.
- Replay functionality

### Personal Statistics
- Total quizzes completed.
- Total questions answered.
- Average quiz score.
- Highest quiz score.
- Performance statistics by difficulty level.

### User Interface
- Consistent styling across all five pages.
- Interactive answer selection.
- Color-coded answer feedback.
- Simple navigation between pages.

## Technologies Used

### Frontend
- HTML
- CSS
- JavaScript

### Backend
- Node.js
- Express.js

### Database
- MongoDB Atlas
- Mongoose

### Authentication
- bcrypt
- express-session
- connect-mongo

### Artificial Intelligence
- Google Gemini API

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB Atlas account
- Google Gemini API key

### 1. Clone the Repository

### 2. Install Dependencies

### 3. Configure Environment Variables

Create a .env file in the root directory of the project
and add the following environment variables:

```env
MONGODB_URI=your_mongodb_connection_string
SESSION_SECRET=your_session_secret
GEMINI_API_KEY=your_gemini_api_key
PORT=3000
NODE_ENV=development
```

### 4. Start the Server

```bash
node server.js
```

### 5. Access the Application

Open the following URL in your web browser:

http://localhost:3000

## AI API

This application uses the Google Gemini API to generate
customized multiple-choice quizzes.

The API receives the user's selected topic, difficulty,
and question count. Gemini returns a structured JSON
response containing:

- Quiz title
- Questions
- Four answer choices per question
- Correct answer indexes
- Answer explanations

The backend  validates the JSON response before
sending it to the frontend.

The application also handles API rate limits, temporary
service unavailability, and invalid responses.

## Database Schema

The application uses MongoDB Atlas as its database and
Mongoose to define and manage its data models.

### User Model

The User model stores account information for registered users.

**Collection:** `users`

| Field | Data Type | Constraints |
|-------|-----------|-------------|
| _id | ObjectId | Automatically generated primary identifier |
| username | String | Required, unique |
| email | String | Required, unique, lowercase, trimmed |
| password | String | Required, hashed using bcrypt |


### QuizResult Model

The QuizResult model stores the results of completed quizzes
and associates each result with a registered user.

**Collection:** `quizresults`

| Field | Data Type | Constraints |
|-------|-----------|-------------|
| _id | ObjectId | Automatically generated primary identifier |
| userId | ObjectId | Required, references the User model |
| topic | String | Required, trimmed, maximum 100 characters |
| difficulty | String | Required, easy, medium, or hard |
| correctAnswer | Number | Required, minimum 0, maximum 10 |
| questionCount | Number | Required, minimum 1, maximum 10 |
| completedAt | Date | Defaults to the current date and time |

### Session Storage

The application uses express-session and connect-mongo to
store authentication sessions in MongoDB.

**Collection:** `sessions`

This collection is automatically managed by connect-mongo
and allows user sessions to persist across server restarts.

## Test Account

| Credential | Value |
|------------|-------|
| Username | test |
| Password | test |

## Deployed Site Link

https://ai-quiz-app-lfy8.onrender.com/stats.html