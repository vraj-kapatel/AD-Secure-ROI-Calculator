const express = require('express');
const { engine } = require('express-handlebars');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Handlebars
app.engine('hbs', engine({
  extname: '.hbs',
  defaultLayout: 'main',
  layoutsDir: path.join(__dirname, 'views/layouts')
}));
app.set('view engine', 'hbs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// ── ROUTES ──

// Home — ROI Calculator
app.get('/', (req, res) => {
  res.render('calculator', {
    title: 'ROI Calculator — AD Secure Enterprise',
    page: 'calculator'
  });
});

// API — Calculate ROI
app.post('/api/calculate', (req, res) => {
  const { users, admins, rate, hoursPerDay, complianceDays, incidents, sox, gdpr, hipaa, soc2 } = req.body;

  const workDays = 250;

  // 1. Daily AD query cost — AD Secure reduces by 90%
  const queryBefore = admins * hoursPerDay * rate * workDays;
  const queryAfter  = queryBefore * 0.05;

  // 2. Compliance reporting — 95% reduction
  const compBefore = admins * complianceDays * 8 * rate;
  const compAfter  = compBefore * 0.05;

  // 3. Security incidents — avg $45K per AD incident, 70% reduction
  const incidentBefore = incidents * 45000;
  const incidentAfter  = incidentBefore * 0.30;

  // 4. Access provisioning — 20% annual turnover, 10 min per user, 92% reduction
  const provBefore = (users * 0.20) * (10/60) * rate;
  const provAfter  = provBefore * 0.08;

  // 5. Compliance framework bonus costs
  let compBonus = 0;
  if (sox)   compBonus += 25000;
  if (gdpr)  compBonus += 18000;
  if (hipaa) compBonus += 15000;
  if (soc2)  compBonus += 12000;

  const totalBefore = queryBefore + compBefore + incidentBefore + provBefore + compBonus;
  const totalAfter  = queryAfter  + compAfter  + incidentAfter  + provAfter;
  const savings     = totalBefore - totalAfter;
  const hoursSaved  = Math.round(admins * hoursPerDay * workDays * 0.90);
  const roi         = Math.round((savings / 15000) * 100);
  const paybackDays = Math.round(15000 / (savings / 365));

  let payback;
  if (paybackDays < 30)       payback = 'Under 1 month';
  else if (paybackDays < 60)  payback = '1–2 months';
  else if (paybackDays < 90)  payback = '2–3 months';
  else if (paybackDays < 180) payback = '3–6 months';
  else                        payback = '6–12 months';

  res.json({
    savings:      Math.round(savings),
    currentCost:  Math.round(totalBefore),
    afterCost:    Math.round(totalAfter),
    hoursSaved,
    threeYear:    Math.round(savings * 3),
    productivity: Math.round((hoursPerDay * 0.9 / (8)) * 100),
    roi,
    payback,
    breakdown: {
      query:    { before: Math.round(queryBefore),    after: Math.round(queryAfter)    },
      comp:     { before: Math.round(compBefore),     after: Math.round(compAfter)     },
      incident: { before: Math.round(incidentBefore), after: Math.round(incidentAfter) },
      prov:     { before: Math.round(provBefore),     after: Math.round(provAfter)     }
    }
  });
});

app.listen(PORT, () => {
  console.log(`\n  AD Secure ROI Calculator running at http://localhost:${PORT}\n`);
});
