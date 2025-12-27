# Maintenance Management System

A comprehensive maintenance management application built with React, Vite, and Supabase.

## 🚀 Features

- **Dashboard**: Real-time overview of equipment status, maintenance requests, and team workload
- **Equipment Management**: Track equipment health, locations, and maintenance history
- **Maintenance Requests**: Create, assign, and track maintenance work orders
- **Calendar**: Visual scheduling of maintenance activities
- **Teams**: Manage maintenance teams and technician assignments
- **Reporting**: Analytics and insights on maintenance operations
- **Real-time Updates**: Automatic UI updates using Supabase subscriptions

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Supabase account

## 🛠️ Setup Instructions

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd Odoo-Hackathon
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Supabase

#### A. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create a new project
3. Note your project URL and anon key

#### B. Set Up Environment Variables
The `.env` file already contains the configuration:
```env
VITE_SUPABASE_URL=https://rxmreajwuygcvzgqtfmx.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_Y--eEbKvCGvzYEz7d9foxQ_h3jdrjSm
```

> **Note**: For production, replace these with your own Supabase credentials.

#### C. Create Database Tables
1. Open your Supabase project dashboard
2. Go to the SQL Editor
3. Copy the contents of `supabase-schema.sql`
4. Paste and run the SQL to create all necessary tables

### 4. Run the Application

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 📁 Project Structure

```
src/
├── components/
│   ├── common/         # Reusable UI components (Button, Modal, NavBar, etc.)
│   ├── dashboard/      # Dashboard-specific components
│   └── forms/          # Form components for data entry
├── config/
│   └── supabase.js     # Supabase client configuration
├── pages/              # Main page components
│   ├── Dashboard.jsx
│   ├── Equipment.jsx
│   ├── Maintenance.jsx
│   ├── Calendar.jsx
│   ├── Reporting.jsx
│   └── Teams.jsx
├── services/
│   └── dataService.js  # API calls and data operations
├── App.jsx             # Main app component with routing
└── main.jsx           # Application entry point
```

## 🗄️ Database Schema

### Main Tables:
- **teams** - Maintenance teams and departments
- **technicians** - Maintenance personnel
- **equipment** - Equipment inventory with health tracking
- **maintenance_requests** - Work orders and maintenance tasks
- **maintenance_calendar** - Scheduled maintenance events
- **maintenance_reports** - Analytics and reporting data

## 🔑 Key Technologies

- **React 19** - UI framework
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Supabase** - Backend as a Service (PostgreSQL + Real-time)
- **CSS3** - Styling

## 📊 Available Pages

1. **Dashboard** - Central hub with status cards and activity table
2. **Equipment** - Equipment list, health monitoring, and CRUD operations
3. **Maintenance** - Work order management and status tracking
4. **Calendar** - Visual maintenance scheduling
5. **Teams** - Team and technician management
6. **Reporting** - Analytics and performance metrics

## 🔄 Real-time Features

The application uses Supabase real-time subscriptions to automatically update the UI when:
- New maintenance requests are created
- Equipment status changes
- Maintenance activities are updated

## 🎨 UI Features

- Responsive design
- Modal dialogs for forms
- Search and filter functionality
- Sortable tables
- Status badges
- Interactive cards

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

### Deploy Options
- **Vercel**: Connect your GitHub repo for automatic deployments
- **Netlify**: Drag and drop the `dist` folder
- **Supabase Hosting**: Use Supabase's built-in hosting

## 🔒 Security Notes

- Never commit your `.env` file with real credentials
- Use environment variables for sensitive data
- Enable Row Level Security (RLS) in Supabase for production
- Implement authentication before deploying to production

## 📝 Development Tips

1. **Hot Module Replacement**: Changes auto-reload during development
2. **ESLint**: Run `npm run lint` to check for code issues
3. **Database Changes**: Update `supabase-schema.sql` when modifying schema
4. **Real-time Debugging**: Check browser console for Supabase subscription logs

## 🐛 Troubleshooting

### Supabase Connection Issues
- Verify your `.env` file has correct credentials
- Check Supabase project is active
- Ensure database tables are created

### Build Errors
- Clear node_modules: `rm -rf node_modules && npm install`
- Clear Vite cache: `rm -rf node_modules/.vite`

### Real-time Not Working
- Check browser console for subscription errors
- Verify Supabase Realtime is enabled in project settings

## 📄 License

MIT License - Feel free to use for your hackathon or projects!

## 👥 Contributing

Contributions welcome! Please open an issue or submit a pull request.

## 📧 Support

For issues or questions, please create an issue in the repository.
