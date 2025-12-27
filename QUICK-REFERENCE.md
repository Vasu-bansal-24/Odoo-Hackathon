# 🎯 Quick Reference Guide

## Database Setup Commands

### Copy SQL Schema to Supabase
1. Open Supabase Dashboard → SQL Editor
2. Copy content from `supabase-schema.sql`
3. Paste and click **Run**

## NPM Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## Environment Variables

Create `.env` file in project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

## Important Files

| File | Purpose |
|------|---------|
| `supabase-schema.sql` | Complete database schema with sample data |
| `.env` | Supabase configuration (never commit this!) |
| `src/config/supabase.js` | Supabase client setup |
| `src/services/dataService.js` | All API calls and data operations |
| `PROJECT-DOCUMENTATION.md` | Complete project documentation |
| `SETUP-GUIDE.md` | Step-by-step setup instructions |

## Pages & Routes

| URL | Component | Description |
|-----|-----------|-------------|
| `/` | Dashboard.jsx | Main overview with status cards |
| `/equipment` | Equipment.jsx | Equipment CRUD operations |
| `/maintenance` | Maintenance.jsx | Work orders management |
| `/calendar` | Calendar.jsx | Maintenance scheduling |
| `/reporting` | Reporting.jsx | Analytics & metrics |
| `/teams` | Teams.jsx | Team & technician management |

## Common Tasks

### Adding New Equipment
1. Go to Equipment page
2. Click "New Equipment"
3. Fill in the form
4. Click "Save Equipment"

### Creating Maintenance Request
1. Go to Dashboard or Maintenance page
2. Click "+ Request" or "+ New Request"
3. Select equipment and assign technician
4. Set priority and scheduled date
5. Click "Create Request"

### Viewing Team Details
1. Go to Teams page
2. Click on any team card
3. View members and statistics

### Checking Analytics
1. Go to Reporting page
2. View real-time statistics
3. Check equipment by category
4. Review recent activity

## Real-time Features

All pages automatically update when:
- New equipment is created
- Maintenance requests change status
- Team members are added/updated
- Any database changes occur

## Color Codes

### Priority Colors
- 🔴 **Critical** - Red (#ef4444)
- 🟡 **High** - Orange (#f59e0b)
- 🔵 **Normal** - Blue (#3b82f6)
- ⚫ **Low** - Gray (#6b7280)

### Status Colors
- 🟢 **Active** - Green (#10b981)
- 🟡 **Maintenance** - Orange (#f59e0b)
- 🔴 **Critical** - Red (#ef4444)
- ⚫ **Retired** - Gray (#6b7280)

### Stage Colors
- 🔵 **New Request** - Blue (#3b82f6)
- 🟡 **In Progress** - Orange (#f59e0b)
- 🟢 **Completed** - Green (#10b981)
- ⚫ **Pending** - Gray (#6b7280)
- 🔴 **Cancelled** - Red (#ef4444)

## Database Tables

### Core Tables
1. **teams** - Maintenance teams/departments
2. **technicians** - Service personnel
3. **equipment** - Assets and machinery
4. **maintenance_requests** - Work orders
5. **maintenance_calendar** - Schedule events
6. **maintenance_reports** - Analytics data

### Key Relationships
```
teams → technicians → maintenance_requests
equipment → maintenance_requests
```

## Testing Checklist

- [ ] Dashboard displays correctly
- [ ] Can create new equipment
- [ ] Can edit/delete equipment
- [ ] Can create maintenance requests
- [ ] Calendar shows scheduled items
- [ ] Reporting page shows analytics
- [ ] Teams page displays team data
- [ ] Real-time updates work
- [ ] Search functionality works
- [ ] Filter buttons work

## Troubleshooting Quick Fixes

### Issue: Can't see data
```bash
# Verify .env file exists and has correct values
cat .env

# Check Supabase tables exist
# Go to Supabase Dashboard → Table Editor
```

### Issue: Real-time not working
1. Check Supabase Dashboard → Database → Replication
2. Ensure Realtime is enabled
3. Check browser console for errors

### Issue: Build errors
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Development Workflow

1. **Start Development Server**
   ```bash
   npm run dev
   ```

2. **Make Changes**
   - Edit files in `src/`
   - Changes auto-reload (HMR)

3. **Test Changes**
   - Check browser at localhost:5173
   - Test all CRUD operations
   - Verify real-time updates

4. **Build for Production**
   ```bash
   npm run build
   ```

5. **Deploy**
   - Push to GitHub
   - Connect to Vercel/Netlify
   - Add environment variables

## Useful Links

- **Supabase Docs**: https://supabase.com/docs
- **React Docs**: https://react.dev
- **Vite Docs**: https://vitejs.dev
- **React Router**: https://reactrouter.com

## Support

For detailed help, see:
- 📄 [PROJECT-DOCUMENTATION.md](./PROJECT-DOCUMENTATION.md)
- 🛠️ [SETUP-GUIDE.md](./SETUP-GUIDE.md)

---

**Quick Tip**: Keep Supabase Dashboard open while developing to monitor:
- Real-time logs
- Database queries
- API requests
- Table data
