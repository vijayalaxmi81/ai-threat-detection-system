# Deployment Guide

Complete step-by-step guide for deploying the Insider Threat Detection System to production using Render (backend) and Vercel (frontend).

## Prerequisites

- GitHub account with your repository pushed
- Render account (https://render.com)
- Vercel account (https://vercel.com)
- Access to repository settings

## Phase 1: Backend Deployment (Render.com)

### Step 1: Prepare Backend Code

1. Ensure your repository has the correct structure:
```
backend/
├── main.py
├── ml_model.py
├── database.py
├── __init__.py
├── requirements.txt
└── .env.example
```

2. Verify `requirements.txt` contains all dependencies:
```
fastapi==0.104.1
uvicorn==0.24.0
pydantic==2.5.0
scikit-learn==1.3.2
numpy==1.26.2
```

3. Push to GitHub:
```bash
git add .
git commit -m "Prepare for deployment"
git push origin main
```

### Step 2: Create Render Web Service

1. Sign in to [Render.com](https://render.com)

2. Click **"New +"** in the top-right corner

3. Select **"Web Service"**

4. **Connect Repository**
   - Select GitHub
   - Authorize Render to access your GitHub account
   - Find and select your repository
   - Click "Connect"

5. **Configure Service**
   - Name: `insider-threat-api`
   - Environment: `Python 3`
   - Region: `Oregon (US West)` (or your preferred region)
   - Branch: `main`

6. **Build & Start Commands**

   Build command:
   ```bash
   pip install -r backend/requirements.txt
   ```

   Start command:
   ```bash
   cd backend && uvicorn main:app --host 0.0.0.0 --port 8000
   ```

7. **Environment Variables**

   Click **"Add Environment Variable"** and add:
   ```
   FASTAPI_ENV=production
   DATABASE_PATH=backend/threat_detection.db
   CORS_ORIGINS=*
   ```

   (We'll restrict CORS later after Vercel deployment)

8. **Advanced Settings**
   - Keep free tier for testing, or select paid plan for production
   - Auto-deploy: Enable (recommended)

9. Click **"Create Web Service"**

### Step 3: Monitor Deployment

1. Watch the build logs - look for:
   ```
   Python version and virtual environment setup
   pip installing requirements
   Service starting on port 8000
   ```

2. Once deployed, Render will show your service URL:
   ```
   https://your-app-name.render.com
   ```

3. Test the backend:
   ```bash
   # Health check
   curl https://your-app-name.render.com/health

   # API documentation
   https://your-app-name.render.com/docs
   ```

### Step 4: Verify Database Initialization

After successful deployment:

1. Check Render logs for database initialization messages
2. Test the dashboard endpoint:
   ```bash
   curl https://your-app-name.render.com/api/dashboard/summary
   ```

3. If needed, you can manually initialize:
   - SSH into Render instance (if available in plan)
   - Or add initialization to the start command

**Note**: SQLite database will persist between deployments in Render's `/opt/render/project/src/` directory.

## Phase 2: Frontend Deployment (Vercel)

### Step 1: Prepare Frontend Code

1. Verify frontend structure:
```
frontend/
├── index.html
├── app.js
├── config.js
├── api.js
├── styles.css
└── pages/
    ├── dashboard.js
    ├── predict.js
    ├── logs.js
    ├── users.js
    └── settings.js
```

2. Update `frontend/config.js` with production API URL:
```javascript
const API_CONFIG = {
  BASE_URL: 'https://your-app-name.render.com',
  // ... rest of config
};
```

3. Commit and push:
```bash
git add frontend/config.js
git commit -m "Update production API URL"
git push origin main
```

### Step 2: Create Vercel Project

1. Sign in to [Vercel.com](https://vercel.com)

2. Click **"Add New..."** → **"Project"**

3. **Import Git Repository**
   - Select "Import Project"
   - Paste your GitHub repository URL
   - Click "Continue"

4. **Configure Project**
   - Project name: `insider-threat-frontend`
   - Framework: Leave as None (vanilla JavaScript)
   - Root directory: `frontend`
   - Build command: Leave empty (static site)
   - Output directory: Leave empty

5. **Environment Variables**
   Click **"Environment Variables"** and add:
   ```
   REACT_APP_API_URL=https://your-app-name.render.com
   ```

6. Click **"Deploy"**

### Step 3: Monitor Vercel Deployment

1. Watch deployment logs
2. Once complete, Vercel shows your deployment URL:
   ```
   https://your-project.vercel.app
   ```

3. Test frontend:
   - Open https://your-project.vercel.app
   - Navigate to Settings page
   - Verify API Status shows "Healthy"

### Step 4: Add Custom Domain (Optional)

1. In Vercel project settings: **Domains**
2. Add your custom domain
3. Follow DNS configuration instructions

## Phase 3: Cross-Origin Configuration

### Update Backend CORS for Production

1. Go to Render dashboard
2. Select your backend service
3. Click **"Environment"** tab
4. Update `CORS_ORIGINS`:
   ```
   https://your-project.vercel.app
   ```

5. This triggers an automatic redeploy

### Alternative: Wildcard (Less Secure)
For development/testing only:
```
CORS_ORIGINS=*
```

## Phase 4: Testing Production

### Backend Testing

```bash
# Health check
curl https://your-app-name.render.com/health

# Get dashboard summary
curl https://your-app-name.render.com/api/dashboard/summary

# Make a prediction
curl -X POST https://your-app-name.render.com/api/predict \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "EMP001",
    "username": "test_user",
    "department": "Engineering",
    "action_type": "LOGIN",
    "hours_worked": 8,
    "files_accessed": 50,
    "data_transferred": 2,
    "login_count": 3
  }'
```

### Frontend Testing

1. Open https://your-project.vercel.app
2. Test each page:
   - Dashboard: View charts and metrics
   - Predict: Submit activity data
   - Logs: View activity logs
   - Users: View employee profiles
   - Settings: Verify API connection

3. Check browser console for errors (F12)

### End-to-End Testing

1. Submit prediction through frontend
2. Verify data saved in backend
3. Check logs page shows new activity
4. Verify dashboard updated with new data

## Phase 5: Monitoring & Maintenance

### Render Monitoring

1. Check **Metrics** tab for:
   - CPU usage
   - Memory usage
   - Request count
   - Error rates

2. Monitor **Logs** for:
   - Application errors
   - Database issues
   - API failures

### Vercel Monitoring

1. Check **Analytics** for:
   - Page load times
   - Error rates
   - Traffic patterns

2. Monitor **Deployments**:
   - Review each deployment
   - Check build times
   - Monitor error logs

### Regular Maintenance

- Weekly: Check logs for errors
- Monthly: Review metrics and performance
- Quarterly: Update dependencies
- As needed: Scale resources if needed

## Troubleshooting Deployment

### Backend Issues

**Service won't start**
```
Error: Module not found
→ Check requirements.txt is in backend/ directory
→ Verify all imports in main.py are available

Error: Port already in use
→ Use port 8000 (default)
→ Render will automatically map this
```

**Database permission errors**
```
→ Render uses read-write directory: /opt/render/project/src/
→ Database file should persist automatically
→ Check file permissions in logs
```

**Slow model training**
```
→ ML model trains on first startup
→ This may take 1-2 minutes
→ Watch logs for "Model training complete"
→ Once done, subsequent requests are fast
```

### Frontend Issues

**API connection errors**
```
→ Verify REACT_APP_API_URL in environment variables
→ Check backend service is running
→ Verify CORS is enabled in backend
→ Check browser console (F12) for details
```

**Charts not displaying**
```
→ Clear browser cache and reload
→ Check Chart.js CDN is loading
→ Verify API returns correct data format
```

**Deployments failing**
```
→ Check logs for build errors
→ Verify all files are committed to git
→ Check root directory is "frontend"
```

## Scaling Considerations

### For Small Deployments (<100 requests/day)
- Render: Free tier Web Service
- Vercel: Free tier
- SQLite is sufficient
- No database migration needed

### For Medium Deployments (100-1,000 requests/day)
- Render: Paid tier ($7/month+)
- Vercel: Pro tier ($20/month)
- Consider migrating to PostgreSQL
- Add caching layer

### For Large Deployments (1,000+ requests/day)
- Render: Professional tier
- PostgreSQL database (Render Postgres)
- Redis caching
- CDN for static assets
- Database optimization
- Load testing recommended

## Security Hardening for Production

### Backend Security

1. **Restrict CORS**
   ```python
   allow_origins=["https://your-vercel-app.vercel.app"]
   ```

2. **Add Authentication**
   - Implement JWT tokens
   - Require API keys
   - Add rate limiting

3. **Environment Variables**
   - Never commit .env files
   - Use Render's Environment Variables
   - Rotate secrets regularly

4. **Database Security**
   - Use PostgreSQL instead of SQLite
   - Enable encryption at rest
   - Regular backups
   - Access controls

5. **API Security**
   - Input validation (done with Pydantic)
   - Request size limits
   - Timeout settings
   - HTTPS only

### Frontend Security

1. **Remove Debug Code**
   - Remove console.log statements
   - Disable developer features
   - Enable minification

2. **Content Security Policy**
   - Add CSP headers
   - Restrict external resources
   - Validate all input

3. **Update Dependencies**
   - Regular npm audits
   - Update vulnerable packages
   - Security scanning

## Rollback Procedures

### If Render Deployment Fails

1. Check logs for error messages
2. Previous version may still be running
3. To rollback:
   - Go to Deployments tab
   - Select previous deployment
   - Click "Redeploy"

### If Vercel Deployment Fails

1. Check deployment logs
2. Fix the issue in code
3. Commit and push to main
4. Vercel auto-redeploys
5. Or manually trigger redeploy

## Post-Deployment Checklist

- [ ] Backend service is running and healthy
- [ ] Frontend is deployed and accessible
- [ ] API URLs are configured correctly
- [ ] CORS is properly configured
- [ ] Database is initialized with data
- [ ] ML model is trained and working
- [ ] All pages load without errors
- [ ] Prediction functionality works
- [ ] Dashboard displays data correctly
- [ ] Logs page shows activities
- [ ] Users page shows employee profiles
- [ ] Settings page shows healthy API
- [ ] HTTPS is enabled everywhere
- [ ] No console errors in browser
- [ ] Mobile responsive design works
- [ ] Custom domain is configured (if used)
- [ ] Monitoring and alerts are set up
- [ ] Backup procedures documented

## Continuous Deployment

For automatic deployments on push:

### Render
- Already enabled by default
- Any push to main branch auto-deploys
- Check "Auto-Deploy" in service settings

### Vercel
- Already enabled by default
- Any push to main branch auto-deploys
- Configure in Project Settings → Deployments

## Support & Troubleshooting

- **Render Docs**: https://render.com/docs
- **Vercel Docs**: https://vercel.com/docs
- **FastAPI Docs**: https://fastapi.tiangolo.com
- **Bootstrap Docs**: https://getbootstrap.com/docs

---

**Deployment Status**: ✓ Ready for Production  
**Last Updated**: May 2024
