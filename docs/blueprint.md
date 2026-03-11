# **App Name**: Project Flow

## Core Features:

- Project Selection & Filtering: A selector dropdown to filter and choose a specific project, dynamically updating the displayed information on the single page.
- Project Details Display: Render a compact, organized view of all project-related data fields, including project name, code, type, dates, hours, status, warranty, next billing date, and account manager.
- Project Data Editing: Allow users to modify and update project details directly on the page, with changes being persisted to the database.
- Available Hours Calculation: Automatically calculate and display the 'horas disponibles' (available hours) based on the sum of 'Horas técnicas' and 'Horas de PM' for the selected project.
- PostgreSQL & Prisma Integration: Implement a robust data layer using PostgreSQL as the database and Prisma ORM for efficient data querying, insertion, and updates.

## Style Guidelines:

- Primary color: A muted professional blue (#3380CC) to evoke reliability and clarity, ideal for a data-centric application.
- Background color: A subtle light gray-blue (#F6F7F8), derived from the primary hue but heavily desaturated to maintain a clean, expansive feel for a minimalist interface.
- Accent color: A soft cyan (#94D1D1) for interactive elements and highlights, offering a pleasant contrast while remaining analogous to the primary blue.
- Headline and Body text font: 'Inter' (sans-serif) for its modern, highly readable, and neutral aesthetic, ensuring a clean and functional appearance across all text elements.
- Utilize a set of minimalist, line-style icons to complement the compact and clean visual design, ensuring clarity without visual clutter.
- Implement a compact, grid-based layout for displaying project data, optimizing for efficient space usage and easy readability on a single-page application, responsive across device sizes.
- Incorporate subtle and smooth transitions for state changes, such as selecting a new project or saving data, enhancing the user experience without being distracting.