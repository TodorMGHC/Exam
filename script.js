const elements = {
    langSelect: document.getElementById('lang'),
    currencySelect: document.getElementById('currency'),
    revenue: document.getElementById('revenue'),
    aov: document.getElementById('aov'),
    rateLead: document.getElementById('rate-lead'),
    rateProspect: document.getElementById('rate-prospect'),
    
    valProspects: document.getElementById('val-prospects'),
    valLeads: document.getElementById('val-leads'),
    valCustomers: document.getElementById('val-customers'),
    
    pctLeads: document.getElementById('pct-leads'),
    pctCustomers: document.getElementById('pct-customers'),
    
    progProspects: document.getElementById('prog-prospects'),
    progLeads: document.getElementById('prog-leads'),
    progCustomers: document.getElementById('prog-customers'),
    
    outLead: document.getElementById('out-lead'),
    outProspect: document.getElementById('out-prospect'),
    
    chartArea: document.getElementById('chart-container')
};

let data = {
    customers: 0,
    leads: 0,
    prospects: 0
};

const i18n = {
    en: {
        language: "Language",
        currency: "Currency",
        campaignStart: "Campaign Start",
        campaignEnd: "Campaign End",
        totalRevenue: "Total Revenue",
        avgOrderValue: "Avg. Order Value",
        prospects: "Prospects",
        leads: "Leads",
        customers: "Customers",
        leadResponseRate: "Lead Response Rate",
        prospectResponseRate: "Prospect Response Rate",
        months: "Months",
        people: "people",
        month: "Month"
    },
    bg: {
        language: "Език",
        currency: "Валута",
        campaignStart: "Начало на кампания",
        campaignEnd: "Край на кампания",
        totalRevenue: "Общи приходи",
        avgOrderValue: "Ср. стойност на поръчка",
        prospects: "Потенциални клиенти",
        leads: "Следи (Leads)",
        customers: "Клиенти",
        leadResponseRate: "Процент на отговор (Leads)",
        prospectResponseRate: "Процент на отговор (Prospects)",
        months: "Месеци",
        people: "души",
        month: "Месец"
    }
};

let currentLang = 'en';

function init() {
    setupEventListeners();
    setupCalendars();
    translateUI();
    updateCalculations();
}

function setupCalendars() {
    flatpickr("#camp-start", {
        dateFormat: "d-M-Y",
        defaultDate: "08-May-2026"
    });
    
    flatpickr("#camp-end", {
        dateFormat: "d-M-Y",
        defaultDate: "04-Nov-2026"
    });
}

function setupEventListeners() {
    ['revenue', 'aov', 'rateLead', 'rateProspect'].forEach(id => {
        elements[id].addEventListener('input', updateCalculations);
    });
    
    if (elements.langSelect) {
        elements.langSelect.addEventListener('change', (e) => {
            currentLang = e.target.value;
            translateUI();
            renderChart();
        });
    }

    if (elements.currencySelect) {
        elements.currencySelect.addEventListener('change', (e) => {
            const symbol = e.target.value === 'eur' ? '€' : '$';
            document.querySelectorAll('.input-with-icon .icon').forEach(icon => {
                icon.innerText = symbol;
            });
        });
    }
}

function translateUI() {
    const langData = i18n[currentLang];
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (langData[key]) {
            el.innerText = langData[key];
        }
    });
}

function updateCalculations() {
    const rev = parseFloat(elements.revenue.value) || 0;
    const aov = parseFloat(elements.aov.value) || 1;
    
    const leadRate = parseFloat(elements.rateLead.value) || 0;
    const prospectRate = parseFloat(elements.rateProspect.value) || 0;
    
    // Update Slider text
    elements.outLead.innerText = leadRate.toFixed(2) + '%';
    elements.outProspect.innerText = prospectRate.toFixed(2) + '%';
    
    // Dynamically update slider track fills
    const bgBase = 'rgba(255,255,255,0.05)';
    const bgFill = '#c4cde0';
    elements.rateLead.style.background = `linear-gradient(to right, ${bgFill} ${leadRate}%, ${bgBase} ${leadRate}%)`;
    elements.rateProspect.style.background = `linear-gradient(to right, ${bgFill} ${prospectRate}%, ${bgBase} ${prospectRate}%)`;
    
    // Core Math Process
    const customers = Math.round(rev / aov);
    const leads = Math.round(customers / (leadRate / 100));
    const prospects = Math.round(leads / (prospectRate / 100));
    
    data = { customers, leads, prospects };
    
    updateStatsUI();
    renderChart();
}

function updateStatsUI() {
    const { prospects, leads, customers } = data;
    
    elements.valProspects.innerText = prospects;
    elements.valLeads.innerText = leads;
    elements.valCustomers.innerText = customers;
    
    const leadPct = prospects ? Math.round((leads / prospects) * 100) : 0;
    const custPct = prospects ? Math.round((customers / prospects) * 100) : 0;
    
    elements.pctLeads.innerText = leadPct + '%';
    elements.pctCustomers.innerText = custPct + '%';
    
    elements.progLeads.style.width = leadPct + '%';
    elements.progCustomers.style.width = custPct + '%';
}

function renderChart() {
    const { prospects, leads, customers } = data;
    
    // Calculate a nice max scale for the x-axis grid
    const rawMax = Math.max(prospects, 10);
    const maxScale = Math.ceil(rawMax / 120) * 120; // Closest logical block
    
    const gridDivsCount = 6;
    const gridSpacing = maxScale / gridDivsCount;
    const langData = i18n[currentLang];
    
    let html = `
        <span style="position:absolute; left:-15px; top:50%; transform:translateY(-50%) rotate(-90deg); font-size:10px; color:var(--text-dim);">${langData.months}</span>
        <div class="chart-grid">
    `;
    
    // Grid Lines
    for (let i = 0; i <= gridDivsCount; i++) {
        const val = Math.round(i * gridSpacing);
        html += `<div class="grid-line"><span>${val > 0 ? val + ' ' + langData.people : '0 ' + langData.people}</span></div>`;
    }
    html += `</div>`;
    
    // Y Axis Labels
    html += `<div class="y-labels">`;
    for (let i = 1; i <= 6; i++) {
        html += `<span style="text-align:right; font-size: 10px; color: var(--text-dim); margin-right: 5px;">${i} -</span>`;
    }
    html += `</div>`;
    
    // Bars
    html += `<div class="chart-bars">`;
    for(let i=1; i<=6; i++) {
        // Linearly distribute values from month 1 to 6
        const ratio = i / 6;
        const p = Math.round(prospects * ratio);
        const l = Math.round(leads * ratio);
        const c = Math.round(customers * ratio);
        
        const wP = maxScale > 0 ? (p / maxScale) * 100 : 0;
        const wL = maxScale > 0 ? (l / maxScale) * 100 : 0;
        const wC = maxScale > 0 ? (c / maxScale) * 100 : 0;
        
        html += `
            <div class="chart-row" 
                 onmousemove="showTooltip(event, ${i}, ${p}, ${l}, ${c})"
                 onmouseleave="hideTooltip()">
                <div class="bar prospect" style="width: ${wP}%"></div>
                <div class="bar lead" style="width: ${wL}%"></div>
                <div class="bar customer" style="width: ${wC}%"></div>
            </div>
        `;
    }
    html += `</div>`;
    
    // Persistent Tooltip Element
    if(!document.getElementById('chart-tooltip')){
        html += `<div id="chart-tooltip" class="tooltip-custom"></div>`;
    }
    
    elements.chartArea.innerHTML = html;
}

window.showTooltip = function(e, month, p, l, c) {
    const tooltip = document.getElementById('chart-tooltip');
    if(!tooltip) return;
    
    const langData = i18n[currentLang];
    
    tooltip.innerHTML = `
        <div style="color: #c4cde0; margin-bottom: 3px;">${langData.month} #${month}</div>
        <div>${langData.prospects}: ${p}</div>
        <div>${langData.leads}: ${l}</div>
        <div>${langData.customers}: ${c}</div>
    `;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const parentRect = elements.chartArea.getBoundingClientRect();
    
    tooltip.style.left = (e.clientX - parentRect.left + 15) + 'px';
    tooltip.style.top = (rect.top - parentRect.top - 15) + 'px';
    tooltip.style.opacity = 1;
}

window.hideTooltip = function() {
    const tooltip = document.getElementById('chart-tooltip');
    if(tooltip) tooltip.style.opacity = 0;
}

init();