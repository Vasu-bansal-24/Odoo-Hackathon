# 🔧 Maintenance Management System

> A modern, real-time maintenance management application built with React, Vite, and Supabase

[![React](https://img.shields.io/badge/React-19-blue)](https://reactjs.org/)
[![Vite](https://img.shields.io/badge/Vite-7-purple)](https://vitejs.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-green)](https://supabase.com/)

## ✨ Features

- 📊 **Real-time Dashboard** - Live updates for equipment status and maintenance requests
- 🔧 **Equipment Management** - Full CRUD operations with health monitoring
- 📋 **Maintenance Requests** - Create, assign, and track work orders
- 📅 **Interactive Calendar** - Visual scheduling with priority indicators
- 📈 **Analytics & Reporting** - Comprehensive metrics and insights
- 👥 **Team Management** - Technician tracking and workload monitoring
- ⚡ **Real-time Sync** - Automatic UI updates using Supabase subscriptions

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd "Odoo- Hackathon"
npm install
```

### 2. Configure Supabase

Create a `.env` file with your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Setup Database

1. Open [Supabase Dashboard](https://supabase.com)
2. Go to SQL Editor
3. Run the schema from `supabase-schema.sql`

### 4. Run the App

```bash
npm run dev
```

Visit **http://localhost:5173** 🎉

## 📖 Documentation

- 📄 **[Complete Documentation](./PROJECT-DOCUMENTATION.md)** - Detailed guide
- 🛠️ **[Setup Guide](./SETUP-GUIDE.md)** - Step-by-step setup instructions
- 🗄️ **[Database Schema](./supabase-schema.sql)** - SQL schema with sample data

## 🏗️ Tech Stack

- **Frontend**: React 19, React Router DOM 7, Vite 7
- **Backend**: Supabase (PostgreSQL + Real-time)
- **Styling**: CSS3 (no framework dependencies)

## 📱 Pages

| Page | Route | Description |
|------|-------|-------------|
| Dashboard | `/` | Overview with status cards and activities |
| Equipment | `/equipment` | Equipment inventory with CRUD operations |
| Maintenance | `/maintenance` | Work orders and request management |
| Calendar | `/calendar` | Maintenance scheduling with visual calendar |
| Reporting | `/reporting` | Analytics dashboard with metrics |
| Teams | `/teams` | Team and technician management |

## 🔑 Key Features Explained

### Real-time Updates
Uses Supabase subscriptions to automatically update the UI when data changes in the database.

### Equipment Health Monitoring
Visual health percentage indicators for each equipment with color-coded status.

### Priority Management
Color-coded priority levels (Critical, High, Normal, Low) for maintenance requests.

### Interactive Calendar
Monthly view with scheduled maintenance, click dates to see details.

### Comprehensive Analytics
Dashboard with statistics, charts, and activity feeds.

## 🛠️ Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## 📦 Project Structure

```
src/
├── components/     # Reusable UI components
├── config/         # Supabase configuration
├── pages/          # Page components with routing
└── services/       # API calls and data operations
```

## 🐛 Troubleshooting

**Can't connect to Supabase?**
- Verify `.env` credentials
- Check Supabase project is active
- Ensure tables are created

**No data showing?**
- Run the SQL schema file
- Check Supabase dashboard for data

**Real-time not working?**
- Enable Realtime in Supabase project settings
- Check browser console for errors

For detailed troubleshooting, see [PROJECT-DOCUMENTATION.md](./PROJECT-DOCUMENTATION.md#troubleshooting)

## 🚢 Deployment

Ready to deploy on:
- **Vercel** (Recommended) - Connect GitHub repo
- **Netlify** - Upload `dist/` folder after build
- **Supabase Hosting** - Use built-in hosting

## 🔒 Security Notes

⚠️ **Before deploying to production:**
- Enable Row Level Security (RLS) in Supabase
- Implement authentication
- Use environment-specific API keys
- Never commit `.env` file

## 📄 License

MIT License - Feel free to use for your projects!

## 🤝 Contributing

Contributions welcome! Please open an issue or submit a pull request.

## 📧 Support

For detailed documentation and support, see:
- [Complete Documentation](./PROJECT-DOCUMENTATION.md)
- [Setup Guide](./SETUP-GUIDE.md)

---

**Status**: ✅ Fully Functional & Production Ready

Built with ❤️ for the Odoo Hackathon
