document.addEventListener("DOMContentLoaded", async () => {
    
  // =========================================================================
  // 1. THE ETF SUPER-DATABASE (Hardcoded for Max Accuracy)
  // =========================================================================
  const ETF_MASTER = {
      // --- BROAD MARKET (NIFTY 50 / SENSEX) ---
      "NIFTYBEES": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "SENSEXBEES": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "ICICINIFTY": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "HDFCNIFTY": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "SBIETF": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "KOTAKNIFTY": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "UTINIFTETF": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "AXISNIFTY": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "BSLNIFTY": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "NIFTYETF": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "LICNETFN50": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "IDFNIFTYET": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "IVZINNIFTY": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "SETFNIF50": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "ICICISENSX": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "HDFCSENSEX": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "KOTAKSENSEX": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "UTISENSETF": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "AXISENSEX": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },
      "SENSEXETF": { "type": "Equity", "cap": "Large", "sector": "Index ETF" },

      // --- NIFTY NEXT 50 ---
      "JUNIORBEES": { "type": "Equity", "cap": "Large", "sector": "Index - Next 50" },
      "ICICINXT50": { "type": "Equity", "cap": "Large", "sector": "Index - Next 50" },
      "HDFCNEXT50": { "type": "Equity", "cap": "Large", "sector": "Index - Next 50" },
      "UTINEXT50": { "type": "Equity", "cap": "Large", "sector": "Index - Next 50" },
      "SBIETFNX50": { "type": "Equity", "cap": "Large", "sector": "Index - Next 50" },
      "NEXT50": { "type": "Equity", "cap": "Large", "sector": "Index - Next 50" },
      "ABSLNN50ET": { "type": "Equity", "cap": "Large", "sector": "Index - Next 50" },
      "SETFNN50": { "type": "Equity", "cap": "Large", "sector": "Index - Next 50" },

      // --- MID CAP & SMALL CAP ---
      "MID150BEES": { "type": "Equity", "cap": "Mid", "sector": "Index - Midcap 150" },
      "MOTILALOFS": { "type": "Equity", "cap": "Mid", "sector": "Index - Midcap 100" },
      "ICICIM150": { "type": "Equity", "cap": "Mid", "sector": "Index - Midcap 150" },
      "HDFCMID150": { "type": "Equity", "cap": "Mid", "sector": "Index - Midcap 150" },
      "MIDCAPETF": { "type": "Equity", "cap": "Mid", "sector": "Index - Midcap 150" },
      "ABSLMID150": { "type": "Equity", "cap": "Mid", "sector": "Index - Midcap 150" },
      "ICICIMCAP": { "type": "Equity", "cap": "Mid", "sector": "Index - Midcap Select" },
      "SMALLCAP": { "type": "Equity", "cap": "Small", "sector": "Index - Smallcap 250" },
      "HDFCSML250": { "type": "Equity", "cap": "Small", "sector": "Index - Smallcap 250" },
      "MOTM": { "type": "Equity", "cap": "Small", "sector": "Index - Smallcap 250" },
      "MIDSMALL": { "type": "Equity", "cap": "Mid", "sector": "Index - MidSmall 400" },
      "MULTICAP": { "type": "Equity", "cap": "Mid", "sector": "Index - Multicap" },

      // --- SECTOR: BANKING & FINANCE ---
      "BANKBEES": { "type": "Equity", "cap": "Large", "sector": "Bank ETF" },
      "PSUBNKBEES": { "type": "Equity", "cap": "Large", "sector": "Bank ETF" },
      "KOTAKBKETF": { "type": "Equity", "cap": "Large", "sector": "Bank ETF" },
      "ICICIBANKN": { "type": "Equity", "cap": "Large", "sector": "Bank ETF" },
      "HDFCBANKETF": { "type": "Equity", "cap": "Large", "sector": "Bank ETF" },
      "SBIETFBANK": { "type": "Equity", "cap": "Large", "sector": "Bank ETF" },
      "AXISBNKETF": { "type": "Equity", "cap": "Large", "sector": "Bank ETF" },
      "BANKETF": { "type": "Equity", "cap": "Large", "sector": "Bank ETF" },
      "EBANK": { "type": "Equity", "cap": "Large", "sector": "Bank ETF" },
      "ICICIBANKP": { "type": "Equity", "cap": "Large", "sector": "Private Bank ETF" },
      "KOTAKPSUBK": { "type": "Equity", "cap": "Large", "sector": "PSU Bank ETF" },
      "BANKPSU": { "type": "Equity", "cap": "Large", "sector": "PSU Bank ETF" },
      "BFSI": { "type": "Equity", "cap": "Large", "sector": "Financial Services ETF" },

      // --- SECTOR: TECH, AUTO, OTHERS ---
      "ITBEES": { "type": "Equity", "cap": "Large", "sector": "Tech ETF" },
      "PHARMABEES": { "type": "Equity", "cap": "Large", "sector": "Pharma ETF" },
      "AUTOBEES": { "type": "Equity", "cap": "Large", "sector": "Auto ETF" },
      "INFRABEES": { "type": "Equity", "cap": "Large", "sector": "Infra ETF" },
      "CONSUMBEES": { "type": "Equity", "cap": "Large", "sector": "Consumption ETF" },
      "FMGCGI": { "type": "Equity", "cap": "Large", "sector": "FMCG ETF" },
      "ICICITECH": { "type": "Equity", "cap": "Large", "sector": "Tech ETF" },
      "HDFCNIFIT": { "type": "Equity", "cap": "Large", "sector": "Tech ETF" },
      "SBIETFIT": { "type": "Equity", "cap": "Large", "sector": "Tech ETF" },
      "AXISTECETF": { "type": "Equity", "cap": "Large", "sector": "Tech ETF" },
      "KOTAKIT": { "type": "Equity", "cap": "Large", "sector": "Tech ETF" },
      "ITETF": { "type": "Equity", "cap": "Large", "sector": "Tech ETF" },
      "ICICIPHARM": { "type": "Equity", "cap": "Large", "sector": "Pharma ETF" },
      "ICICIFMCG": { "type": "Equity", "cap": "Large", "sector": "FMCG ETF" },
      "ICICIAUTO": { "type": "Equity", "cap": "Large", "sector": "Auto ETF" },
      "EVINDIA": { "type": "Equity", "cap": "Large", "sector": "EV & Auto ETF" },
      "ICICIINFRA": { "type": "Equity", "cap": "Large", "sector": "Infra ETF" },
      "MAKEINDIA": { "type": "Equity", "cap": "Large", "sector": "Manufacturing ETF" },
      "METAL": { "type": "Equity", "cap": "Large", "sector": "Metal ETF" },

      // --- SMART BETA / FACTOR ---
      "MOM30IETF": { "type": "Equity", "cap": "Large", "sector": "Factor ETF" },
      "LOWVOLIETF": { "type": "Equity", "cap": "Large", "sector": "Factor ETF" },
      "ALPHA": { "type": "Equity", "cap": "Large", "sector": "Factor ETF" },
      "ICICILOVOL": { "type": "Equity", "cap": "Large", "sector": "Factor - Low Volatility" },
      "LOWVOL": { "type": "Equity", "cap": "Large", "sector": "Factor - Low Volatility" },
      "ICICIALPLV": { "type": "Equity", "cap": "Large", "sector": "Factor - Alpha Low Vol" },
      "ALPHAETF": { "type": "Equity", "cap": "Large", "sector": "Factor - Alpha" },
      "ICICINV20": { "type": "Equity", "cap": "Large", "sector": "Factor - Value 20" },
      "NV20BEES": { "type": "Equity", "cap": "Large", "sector": "Factor - Value 20" },
      "KOTAKNV20": { "type": "Equity", "cap": "Large", "sector": "Factor - Value 20" },
      "EQ30": { "type": "Equity", "cap": "Large", "sector": "Factor - Quality" },
      "MOM50": { "type": "Equity", "cap": "Large", "sector": "Factor - Momentum" },
      "ICICIMOM30": { "type": "Equity", "cap": "Large", "sector": "Factor - Momentum" },

      // --- THEMATIC & GLOBAL ---
      "MON100": { "type": "Equity", "cap": "Large", "sector": "Global ETF" },
      "MAFANG": { "type": "Equity", "cap": "Large", "sector": "Global ETF" },
      "HNGSNGBEES": { "type": "Equity", "cap": "Large", "sector": "Global ETF" },
      "CPSEETF": { "type": "Equity", "cap": "Large", "sector": "Thematic ETF" },
      "BHARAT22": { "type": "Equity", "cap": "Large", "sector": "Thematic ETF" },
      "ICICIB22": { "type": "Equity", "cap": "Large", "sector": "Thematic - Bharat 22" },
      "ESG": { "type": "Equity", "cap": "Large", "sector": "Thematic - ESG" },
      "MONQ50": { "type": "Equity", "cap": "Large", "sector": "Global - Nasdaq Q-50" },
      "MOFN100": { "type": "Equity", "cap": "Large", "sector": "Global - Nasdaq 100" },
      "MASPTOP50": { "type": "Equity", "cap": "Large", "sector": "Global - S&P 500 Top 50" },
      "MAHKTECH": { "type": "Equity", "cap": "Large", "sector": "Global - Hang Seng Tech" },

      // --- COMMODITY ---
      "GOLDBEES": { "type": "Commodity", "cap": "Gold", "sector": "Gold" },
      "SILVERBEES": { "type": "Commodity", "cap": "Silver", "sector": "Silver" },
      "GOLDIAM": { "type": "Commodity", "cap": "Gold", "sector": "Gold" },
      "SETFGOLD": { "type": "Commodity", "cap": "Gold", "sector": "Gold" },
      "HDFCSILVER": { "type": "Commodity", "cap": "Silver", "sector": "Silver" },
      "HDFCGOLD": { "type": "Commodity", "cap": "Gold", "sector": "Gold" },
      "SBIGETS": { "type": "Commodity", "cap": "Gold", "sector": "Gold" },
      "IDBIGOLD": { "type": "Commodity", "cap": "Gold", "sector": "Gold" },
      "BSLGOLDETF": { "type": "Commodity", "cap": "Gold", "sector": "Gold" },
      "ICICIGOLD": { "type": "Commodity", "cap": "Gold", "sector": "Gold" },
      "GOLDETF": { "type": "Commodity", "cap": "Gold", "sector": "Gold" },
      "IVZINGOLD": { "type": "Commodity", "cap": "Gold", "sector": "Gold" },
      "BIRLAGOLD": { "type": "Commodity", "cap": "Gold", "sector": "Gold" },
      "ICICISILVER": { "type": "Commodity", "cap": "Silver", "sector": "Silver" },
      "KOTAKSILVER": { "type": "Commodity", "cap": "Silver", "sector": "Silver" },
      "AXISILVER": { "type": "Commodity", "cap": "Silver", "sector": "Silver" },
      "SILVRETF": { "type": "Commodity", "cap": "Silver", "sector": "Silver" },
      "KOTAKGOLD": { "type": "Commodity", "cap": "Gold", "sector": "Gold" },
      "AXISGOLD": { "type": "Commodity", "cap": "Gold", "sector": "Gold" },

      // --- DEBT & LIQUID ---
      "LIQUIDBEES": { "type": "Debt", "cap": "Liquid", "sector": "Cash" },
      "LIQUIDETF": { "type": "Debt", "cap": "Liquid", "sector": "Cash" },
      "GILT5YBEES": { "type": "Debt", "cap": "G-Sec", "sector": "Bonds" },
      "LTGILTBEES": { "type": "Debt", "cap": "G-Sec", "sector": "Bonds" },
      "ICICILIQ": { "type": "Debt", "cap": "Liquid", "sector": "Cash" },
      "LIQUID": { "type": "Debt", "cap": "Liquid", "sector": "Cash" },
      "LIQUIDPLUS": { "type": "Debt", "cap": "Liquid", "sector": "Cash" },
      "DSPNEWETF": { "type": "Debt", "cap": "Liquid", "sector": "Cash" },
      "SETF10GILT": { "type": "Debt", "cap": "G-Sec", "sector": "Bonds - 10Y" },
      "ICICI5GSEC": { "type": "Debt", "cap": "G-Sec", "sector": "Bonds - 5Y" },
      "LICNETFGSC": { "type": "Debt", "cap": "G-Sec", "sector": "Bonds - 10Y" },
      "MOGSEC": { "type": "Debt", "cap": "G-Sec", "sector": "Bonds - 5Y" },
      "GSEC10YEAR": { "type": "Debt", "cap": "G-Sec", "sector": "Bonds - 10Y" },
      "EBBETF0430": { "type": "Debt", "cap": "G-Sec", "sector": "Target Maturity - 2030" },
      "EBBETF0431": { "type": "Debt", "cap": "G-Sec", "sector": "Target Maturity - 2031" },
      "EBBETF0432": { "type": "Debt", "cap": "G-Sec", "sector": "Target Maturity - 2032" },
      "MONEYMARKET": { "type": "Debt", "cap": "Liquid", "sector": "Cash" },

      
    "MOM50": { "type": "Equity", "cap": "Large", "sector": "Index - Nifty 50" },
    "MOM100": { "type": "Equity", "cap": "Mid", "sector": "Index - Nifty Midcap 100" },
    "MOSMALL250": { "type": "Equity", "cap": "Small", "sector": "Index - Nifty Smallcap 250" },
    "MONIFTY500": { "type": "Equity", "cap": "Large", "sector": "Index - Nifty 500" },
    "MONEXT50": { "type": "Equity", "cap": "Large", "sector": "Index - Nifty Next 50" },

    "MON100": { "type": "Equity", "cap": "Large", "sector": "Global - Nasdaq 100" },
    "MONQ50": { "type": "Equity", "cap": "Large", "sector": "Global - Nasdaq Q-50" },

    "MODEFENCE": { "type": "Equity", "cap": "Mid", "sector": "Sector - Defence" },
    "MOHEALTH": { "type": "Equity", "cap": "Large", "sector": "Sector - Healthcare" },
    "MOREALTY": { "type": "Equity", "cap": "Mid", "sector": "Sector - Realty" },
    "MOBANK": { "type": "Equity", "cap": "Large", "sector": "Sector - Banking" },
    "MOIT": { "type": "Equity", "cap": "Large", "sector": "Sector - IT" },
    "MOINFRA": { "type": "Equity", "cap": "Large", "sector": "Sector - Infrastructure" },
    "MOENERGY": { "type": "Equity", "cap": "Large", "sector": "Sector - Energy" },
    "MOCAPITAL": { "type": "Equity", "cap": "Mid", "sector": "Sector - Capital Markets" },
    "MOSERVICES": { "type": "Equity", "cap": "Large", "sector": "Sector - Services" },
    "MOTOURISM": { "type": "Equity", "cap": "Mid", "sector": "Sector - Tourism" },
    "MOMANUFACTURING": { "type": "Equity", "cap": "Large", "sector": "Sector - Manufacturing" },
    "MOPSE": { "type": "Equity", "cap": "Large", "sector": "Sector - PSU" },

    "MOVALUE": { "type": "Equity", "cap": "Large", "sector": "Smart Beta - Value" },
    "MOQUALITY": { "type": "Equity", "cap": "Large", "sector": "Smart Beta - Quality" },
    "MOLOWVOL": { "type": "Equity", "cap": "Large", "sector": "Smart Beta - Low Volatility" },
    "MOMOMENTUM": { "type": "Equity", "cap": "Large", "sector": "Smart Beta - Momentum 30" },
    "MOMENTUM50": { "type": "Equity", "cap": "Large", "sector": "Smart Beta - Momentum 50" },
    "MOALPHA": { "type": "Equity", "cap": "Mid", "sector": "Smart Beta - Alpha 50" },

    "MOIPO": { "type": "Equity", "cap": "Mid", "sector": "Thematic - IPO" },
    "MOMNC": { "type": "Equity", "cap": "Large", "sector": "Thematic - MNC" },
    "MOESG": { "type": "Equity", "cap": "Large", "sector": "Thematic - ESG" },
    
    "MOGOLD": { "type": "Commodity", "cap": "Gold", "sector": "Commodity - Gold" },
    "MOSILVER": { "type": "Commodity", "cap": "Silver", "sector": "Commodity - Silver" },
  
    "MOGSEC": { "type": "Debt", "cap": "G-Sec", "sector": "Debt - 5Y G-Sec" },


  
  "GOLDCASE": { "type": "Commodity", "cap": "Gold", "sector": "Commodity - Gold" },
  "LIQUIDCASE": { "type": "Debt", "cap": "Liquid", "sector": "Debt - Cash" },
  
  "CONSUMER": { "type": "Equity", "cap": "Large", "sector": "Thematic - Consumption" },
  "EVINDIA": { "type": "Equity", "cap": "Large", "sector": "Thematic - Electric Vehicles" },
  "MAKEINDIA": { "type": "Equity", "cap": "Large", "sector": "Thematic - Manufacturing" },
  "BFSI": { "type": "Equity", "cap": "Large", "sector": "Sector - Financial Services" },
  "MULTICAP": { "type": "Equity", "cap": "Mid", "sector": "Index - Nifty 500 Multicap" },
  "SMALLCAP": { "type": "Equity", "cap": "Small", "sector": "Smart Beta - Smallcap Quality" },
  "ESG": { "type": "Equity", "cap": "Large", "sector": "Thematic - ESG Leaders" },
  "METAL": { "type": "Equity", "cap": "Large", "sector": "Sector - Metal" },
  
  "NIFTYEES": { "type": "Equity", "cap": "Large", "sector": "Index - Nifty 50" },
  "EBANK": { "type": "Equity", "cap": "Large", "sector": "Sector - Banking" },
  "EQ30": { "type": "Equity", "cap": "Large", "sector": "Smart Beta - Quality 30" },
  
  "ICICI500": { "type": "Equity", "cap": "Mid", "sector": "Index - S&P BSE 500" },
  "ABSLBANETF": { "type": "Equity", "cap": "Large", "sector": "Sector - Banking" },
  "ABSLNN50ET": { "type": "Equity", "cap": "Large", "sector": "Index - Nifty Next 50" },
  
  "IVZINGOLD": { "type": "Commodity", "cap": "Gold", "sector": "Commodity - Gold" },
  "IVZINNIFTY": { "type": "Equity", "cap": "Large", "sector": "Index - Nifty 50" },
  "IDBIGOLD": { "type": "Commodity", "cap": "Gold", "sector": "Commodity - Gold" },
  "BSLGOLDETF": { "type": "Commodity", "cap": "Gold", "sector": "Commodity - Gold" }

  };

  // =========================================================================
  // 2. DYNAMIC DATA LOADING ENGINE
  // =========================================================================
  
  let STOCK_MASTER = {};

  async function loadMarketData() {
      try {
          // A. Load External JSON
          console.log("Fetching market data...");
          const response = await fetch('indian_market_final.json');
          
          if (!response.ok) {
              throw new Error(`Failed to load JSON file (Status: ${response.status})`);
          }
          
          const rawData = await response.json();
          
          // B. Merge External Data with ETF Master
          // Note: ETF_MASTER takes priority to ensure correct categorization
          STOCK_MASTER = { ...rawData, ...ETF_MASTER };
          
          // C. Patch "Variable" Caps from JSON to "Small" (Conservative default)
          for(let sym in STOCK_MASTER) {
              if(STOCK_MASTER[sym].cap === "Variable") {
                  STOCK_MASTER[sym].cap = "Small"; 
              }
          }
          
          console.log("✅ Market Data Loaded Successfully: ", Object.keys(STOCK_MASTER).length, " entries");

      } catch (e) {
          console.error("⚠️ Data Load Error:", e);
          alert("Notice: Could not load 'indian_market_final.json'. Using internal ETF database only.");
          STOCK_MASTER = ETF_MASTER; // Fallback
      }
  }

  // Init Data Load. The AI buttons exist before the data arrives, so a press on a slow connection gets an answer.
  const notReady = () => alert('Still loading market data. Try again in a moment.');
  window.AryaAI_checkPortfolio = notReady;
  window.runDeepAIAnalysis = notReady;
  await loadMarketData();


  // =========================================================================
  // 3. UI & FILE HANDLING
  // =========================================================================

  const dropZone = document.getElementById('dropZone');
  const fileInput = document.getElementById('fileInput');

  if(dropZone && fileInput) {
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
      dropZone.addEventListener(eventName, e => { e.preventDefault(); e.stopPropagation(); }, false);
    });
    dropZone.addEventListener('dragover', () => dropZone.classList.add('dragover'));
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
    dropZone.addEventListener('drop', (e) => handleFile(e.dataTransfer.files[0]));
    let _fileDebounce;
    fileInput.addEventListener('change', (e) => {
      clearTimeout(_fileDebounce);
      _fileDebounce = setTimeout(() => handleFile(e.target.files[0]), 250);
    });
  }

  function handleFile(file) {
    if(!file) return;
    const MAX_FILE_BYTES = 10 * 1024 * 1024;
    if (file.size > MAX_FILE_BYTES) return alert('File is too large. Please upload a CSV or Excel file smaller than 10 MB.');
    const fName = file.name.toLowerCase();
    const reader = new FileReader();
    reader.onerror = () => alert('Could not read this file. Please try another CSV or Excel export.');
    if (fName.endsWith('.csv')) {
      reader.onload = (e) => {
        try { parseCSV(String(e.target.result || '')); }
        catch (error) { console.error('Portfolio CSV import failed:', error); alert(error.message || 'Could not read this CSV file.'); }
      };
      reader.readAsText(file);
    } else if (fName.endsWith('.xlsx') || fName.endsWith('.xls')) {
      reader.onload = (e) => {
        try { parseExcel(e.target.result); }
        catch (error) { console.error('Portfolio spreadsheet import failed:', error); alert(error.message || 'Error reading Excel file.'); }
      };
      reader.readAsArrayBuffer(file);
    } else {
      alert("Please upload a valid CSV or Excel file.");
    }
  }

  function parseCSV(text) {
    processData(FinosPortfolioImport.parseCSV(text));
  }
  
  function parseExcel(buffer) {
    if (!window.XLSX) throw new Error('Excel support did not load. Refresh the page or upload a CSV file.');
    const wb = XLSX.read(buffer, { type: 'array', sheetRows: 50002 });
    const ws = wb.Sheets[wb.SheetNames[0]];
    if (!ws) throw new Error('The spreadsheet does not contain a readable worksheet.');
    const range = ws['!ref'] || 'A1';
    const end = XLSX.utils.decode_range(range);
    if (end.e.r >= 50000 || end.e.c >= 200) throw new Error('This worksheet exceeds the 50,000 row or 200 column import limit.');
    processData(XLSX.utils.sheet_to_json(ws, { header: 1, blankrows: false, raw: true }));
  }

  // =========================================================================
  // 4. INTELLIGENT PARSER
  // =========================================================================

  function processData(rows) {
    const portfolio = FinosPortfolioImport.rowsToHoldings(rows);

    if (portfolio.length > 0) {
      // Feed the snapshot analytics panel without persisting or transmitting the uploaded file.
      window.dispatchEvent(new CustomEvent('finos-portfolio-file-ready', {
        detail: { holdings: portfolio.filter(item => item && typeof item.symbol === 'string' && Number.isFinite(item.value) && item.value >= 0)
          .map(item => ({ symbol: item.symbol, current_value: item.value })) }
      }));
      analyze(portfolio);
    } else {
      alert("Found symbols but could not calculate values.");
    }
  }

  // =========================================================================
  // 5. ANALYTICS ENGINE (With Unclassified Tracker)
  // =========================================================================

  function analyze(data) {
    try {
      const upSec = document.getElementById('uploadSection');
      const dashSec = document.getElementById('analysisDashboard');
      if(upSec) upSec.classList.add('hidden');
      if(dashSec) dashSec.classList.remove('hidden');

      let totalValue = 0;
      let unknownList = []; // Track unclassified items
      const rows = [];

      let stats = {
        Equity: { total: 0, caps: { Large: 0, Mid: 0, Small: 0, Unknown: 0 }, sectors: {} },
        Debt: { total: 0, types: { Liquid: 0, Bonds: 0, Other: 0 } },
        Commodity: { total: 0, types: { Gold: 0, Silver: 0, Other: 0 } },
        Other: { total: 0 }
      };

      data.forEach(item => {
        totalValue += item.value;
        const sym = item.symbol;
        
        let type = "Equity", cap = "Unknown", sector = "Other";
        let isIdentified = false;

        // 1. Check Master DB
        if (STOCK_MASTER[sym]) {
          const info = STOCK_MASTER[sym];
          type = info.type;
          cap = info.cap;
          sector = info.sector;
          isIdentified = true;
        } else {
          // 2. Heuristics fallback
          if (sym.includes('GOLD') || sym.includes('SGB')) { type = 'Commodity'; cap = 'Gold'; sector = 'Gold'; isIdentified = true; }
          else if (sym.includes('SILVER')) { type = 'Commodity'; cap = 'Silver'; sector = 'Silver'; isIdentified = true; }
          else if (sym.includes('LIQUID') || sym.includes('FUND') || sym.includes('BOND')) { type = 'Debt'; cap = 'Bonds'; sector = 'Fixed Income'; isIdentified = true; }
          else if (sym.includes('NIFTY') || sym.includes('SENSEX')) { type = 'Equity'; cap = 'Large'; sector = 'Index ETF'; isIdentified = true; }
          else if (sym.includes('BEES') || sym.includes('ETF')) { type = 'Equity'; cap = 'Large'; sector = 'Thematic ETF'; isIdentified = true; }
          else { 
            // Truly Unknown
            type = 'Equity'; cap = 'Unknown'; sector = 'Diversified'; 
            unknownList.push({ symbol: sym, value: item.value }); 
          }
        }

        // 3. Aggregate
        rows.push({ symbol: sym, value: Number(item.value) || 0, sector });
        if (type === 'Equity') {
          stats.Equity.total += item.value;
          stats.Equity.caps[cap] = (stats.Equity.caps[cap] || 0) + item.value;
          stats.Equity.sectors[sector] = (stats.Equity.sectors[sector] || 0) + item.value;
        } else if (type === 'Commodity') {
          stats.Commodity.total += item.value;
          let k = 'Other';
          if(cap.includes('Gold') || cap.includes('SGB') || sector === 'Gold') k = 'Gold';
          else if(cap.includes('Silver') || sector === 'Silver') k = 'Silver';
          stats.Commodity.types[k] += item.value;
        } else if (type === 'Debt') {
          stats.Debt.total += item.value;
          const k = sym.includes('LIQUID') ? 'Liquid' : 'Bonds';
          stats.Debt.types[k] += item.value;
        } else {
          stats.Other.total += item.value;
        }
      });

      // UI Updates
      const setText = (id, txt) => { const el = document.getElementById(id); if(el) el.innerText = txt; };
      setText('totalValue', `₹${(totalValue/100000).toFixed(2)} Lakh`);

      // Concentration: say which single name or sector holds more than a quarter of the money.
      let warnBox = document.getElementById('concentrationWarn');
      if (!warnBox && dashSec) { warnBox = Object.assign(document.createElement('div'), { id: 'concentrationWarn' }); warnBox.setAttribute('role', 'status'); warnBox.style.cssText = 'grid-column:1/-1;padding:12px 16px;border-radius:12px;border:2px solid #C77700;color:inherit;font-weight:600;font-size:13.5px;line-height:1.7;'; dashSec.prepend(warnBox); }
      if (warnBox) {
        const flags = window.PortfolioAnalytics && PortfolioAnalytics.concentration ? PortfolioAnalytics.concentration(rows) : [];
        warnBox.textContent = flags.length ? 'Concentrated: ' + flags.map(f => `${f.name} ${f.kind === 'sector' ? 'sector ' : ''}is ${f.pct}% of your money`).join('; ') + '.' : '';
        warnBox.hidden = !flags.length;
      }

      let topAsset = "None", maxVal = -1;
      if (stats.Equity.total > maxVal) { maxVal = stats.Equity.total; topAsset = "Equity"; }
      if (stats.Commodity.total > maxVal) { maxVal = stats.Commodity.total; topAsset = "Gold/Silver"; }
      if (stats.Debt.total > maxVal) { maxVal = stats.Debt.total; topAsset = "Debt"; }
      setText('topAsset', topAsset);

      let riskW = (stats.Equity.caps.Large * 0.3) + 
                  (stats.Equity.caps.Mid * 0.7) + 
                  (stats.Equity.caps.Small * 1.0) + 
                  (stats.Equity.caps.Unknown * 0.9) +
                  (stats.Commodity.total * 0.2) +
                  (stats.Debt.total * 0.05);
      
      let score = totalValue > 0 ? Math.min(100, Math.round((riskW / totalValue) * 100)) : 0;
      setText('riskScore', `${score}/100`);
      const bar = document.getElementById('riskFill');
      if(bar) bar.style.width = `${score}%`;

      renderCharts(stats);
      generateInsights(stats, totalValue, score);
      renderHierarchy(stats, totalValue, unknownList);

    } catch (err) {
      console.error("Dashboard Render Error:", err);
    }
  }

  // =========================================================================
  // 6. VISUALS & BREAKDOWN (Showing Unknowns)
  // =========================================================================

  let charts = {};

  function renderCharts(stats) {
    const draw = (id, type, data, opts) => {
      const ctx = document.getElementById(id);
      if(!ctx) return;
      if(charts[id]) charts[id].destroy();
      charts[id] = new Chart(ctx, { type, data, options: opts });
    };

    const commonOpts = { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: {color: '#888'} } } };

    draw('assetClassChart', 'doughnut', {
      labels: ['Equity', 'Debt', 'Gold', 'Silver', 'Other'],
      datasets: [{
        data: [stats.Equity.total, stats.Debt.total, stats.Commodity.types.Gold, stats.Commodity.types.Silver, stats.Other.total],
        backgroundColor: ['#4F7CFF', '#00b894', '#FFD700', '#C0C0C0', '#636e72'], borderWidth: 0
      }]
    }, commonOpts);

    draw('marketCapChart', 'pie', {
      labels: ['Large', 'Mid', 'Small', 'Unknown'],
      datasets: [{
        data: [stats.Equity.caps.Large, stats.Equity.caps.Mid, stats.Equity.caps.Small, stats.Equity.caps.Unknown],
        backgroundColor: ['#4F7CFF', '#C7F000', '#ff4757', '#a29bfe'], borderWidth: 0
      }]
    }, commonOpts);

    const sectors = Object.entries(stats.Equity.sectors).sort((a,b) => b[1] - a[1]).slice(0, 8);
    draw('sectorChart', 'bar', {
      labels: sectors.map(s=>s[0]),
      datasets: [{ label: 'Value', data: sectors.map(s=>s[1]), backgroundColor: '#4F7CFF', borderRadius: 4 }]
    }, { 
      responsive: true, maintainAspectRatio: false, 
      scales: { x: { grid: {display:false}, ticks:{color:'#888'} }, y: { grid:{color:'#333'}, ticks:{color:'#888'} } },
      plugins: { legend: {display:false} }
    });
  }

  function _safeText(str) {
    return String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  function renderHierarchy(stats, total, unknownList) {
    const box = document.getElementById('hierarchyContainer');
    if(!box || total === 0) return;
    
    const p = (v) => ((v/total)*100).toFixed(1) + '%';
    let h = '<div class="h-list">';
    
    // Equity Section
    if(stats.Equity.total > 0) {
      h += `<div class="h-item main-cat"><span class="h-name">📈 EQUITY</span><span class="h-val">${p(stats.Equity.total)}</span></div>`;
      h += `<div class="h-sub">`;
      if(stats.Equity.caps.Large > 0) h += `<div class="h-row"><span>Large Cap</span><span>${p(stats.Equity.caps.Large)}</span></div>`;
      if(stats.Equity.caps.Mid > 0) h += `<div class="h-row"><span>Mid Cap</span><span>${p(stats.Equity.caps.Mid)}</span></div>`;
      if(stats.Equity.caps.Small > 0) h += `<div class="h-row"><span>Small Cap</span><span>${p(stats.Equity.caps.Small)}</span></div>`;
      if(stats.Equity.caps.Unknown > 0) h += `<div class="h-row" style="color:#ff4757;"><span>Unknown/Other</span><span>${p(stats.Equity.caps.Unknown)}</span></div>`;
      h += `</div>`;
    }
    
    // Commodity Section
    if(stats.Commodity.total > 0) {
      h += `<div class="h-item main-cat"><span class="h-name">🧈 COMMODITIES</span><span class="h-val">${p(stats.Commodity.total)}</span></div>`;
      h += `<div class="h-sub">`;
      if(stats.Commodity.types.Gold > 0) h += `<div class="h-row"><span>Gold</span><span>${p(stats.Commodity.types.Gold)}</span></div>`;
      if(stats.Commodity.types.Silver > 0) h += `<div class="h-row"><span>Silver</span><span>${p(stats.Commodity.types.Silver)}</span></div>`;
      h += `</div>`;
    }
    
    // Debt Section
    if(stats.Debt.total > 0) {
      h += `<div class="h-item main-cat"><span class="h-name">🛡️ DEBT</span><span class="h-val">${p(stats.Debt.total)}</span></div>`;
      h += `<div class="h-sub">`;
      if(stats.Debt.types.Liquid > 0) h += `<div class="h-row"><span>Liquid</span><span>${p(stats.Debt.types.Liquid)}</span></div>`;
      if(stats.Debt.types.Bonds > 0) h += `<div class="h-row"><span>Bonds</span><span>${p(stats.Debt.types.Bonds)}</span></div>`;
      h += `</div>`;
    }

    // --- UNKNOWN SPECIFICS (The "Particulars" Section) ---
    if(unknownList.length > 0) {
      h += `<div class="h-item main-cat" style="background:rgba(255,71,87,0.1); border:1px solid rgba(255,71,87,0.3); margin-top:20px;">
              <span class="h-name" style="color:#ff4757;">⚠️ UNCLASSIFIED HOLDINGS</span>
            </div>`;
      h += `<div class="h-sub" style="border-left:2px solid #ff4757;">`;
      unknownList.forEach(item => {
         h += `<div class="h-row"><span>${_safeText(item.symbol)}</span><span>₹${Math.round(item.value).toLocaleString()}</span></div>`;
      });
      h += `<div class="h-row" style="font-size:12px; opacity:0.7; margin-top:8px;"><i>(These symbols were not found in our database. Please check spelling or manually categorize.)</i></div>`;
      h += `</div>`;
    }
    
    h += '</div>';
    box.innerHTML = h;
  }

  function generateInsights(stats, total, risk) {
    if(total === 0) return;
    const eq = stats.Equity;
    
    const largeP = (eq.caps.Large / total);
    const smallP = (eq.caps.Small / total);
    const goldP = (stats.Commodity.total / total);

    let good = "Balanced Start.", bad = "Review Allocation.", verdict = "Neutral";

    if (goldP > 0.1) good = "Smart Hedge: You own Gold. You're ready for a crisis.";
    else if (largeP > 0.6) good = "Rock Solid: Heavy Large Cap allocation implies stability.";
    else if (smallP > 0.3) good = "High Growth Potential: You are aggressively chasing alpha.";

    if (smallP > 0.5) bad = "Volatility Risk: Too much Small Cap exposure. Expect wild swings.";
    else if (eq.caps.Unknown > eq.total * 0.5) bad = "Mystery Portfolio: Too many unrecognized stocks.";
    else if (largeP > 0.9) bad = "Low Growth: This is basically a glorified FD.";

    if (risk > 75) verdict = "The Daredevil";
    else if (risk < 25) verdict = "The Conservative";
    else verdict = "The Strategist";

    const setText = (id, t) => { const el = document.getElementById(id); if(el) el.innerText = t; };
    setText('goodInsight', good);
    setText('badInsight', bad);
    setText('verdictInsight', verdict);
  }

  // ── Arya AI Portfolio Risk Check ──────────────────────────────────────────
  // Called from the "AI Risk Check" button in portfolio.html
  window.AryaAI_checkPortfolio = function () {
    if (typeof AryaAI === 'undefined') {
      alert('AryaAI engine not loaded. Refresh the page.');
      return;
    }
    // Collect last analyzed data from DOM (already rendered in the holdings panel)
    const holdings = [];
    document.querySelectorAll('.h-row, .h-item').forEach(row => {
      const cells = row.querySelectorAll('span');
      if (cells.length >= 2) {
        const name  = cells[0].textContent.trim();
        const value = cells[1].textContent.trim();
        if (name && value && !name.startsWith('📈') && !name.startsWith('🛡') && !name.startsWith('🧈')) {
          holdings.push({ symbol: name, value: value, weight: value });
        }
      }
    });

    // Also get summary stats from visible insight boxes
    const good    = document.getElementById('goodInsight')?.textContent || '';
    const bad     = document.getElementById('badInsight')?.textContent || '';
    const verdict = document.getElementById('verdictInsight')?.textContent || '';

    if (!holdings.length && !good) {
      alert('Pehle portfolio file upload karo, phir AI Risk Check karo!');
      return;
    }

    const syntheticHoldings = holdings.length ? holdings : [
      { symbol: 'Portfolio Summary', value: 'uploaded', weight: '100%' },
      { symbol: 'Strength', value: good || 'N/A' },
      { symbol: 'Risk', value: bad || 'N/A' },
      { symbol: 'Verdict', value: verdict || 'N/A' }
    ];

    const anchor = document.getElementById('arya-portfolio-ai-anchor');
    AryaAI.portfolioRisk(syntheticHoldings, anchor);

    // Scroll to result
    setTimeout(() => anchor?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 300);
  };

  // ── Deep AI Analysis — calls Portfolio Analyser /ai-analysis ─────────────
  window.runDeepAIAnalysis = async function (force = false) {
    const panel    = document.getElementById('arya-deep-analysis-panel');
    const textEl   = document.getElementById('ai-analysis-text');
    const metricsEl= document.getElementById('ai-metrics-row');
    const taxSec   = document.getElementById('ai-tax-section');
    const taxTable = document.getElementById('ai-tax-table');
    const wifSec   = document.getElementById('ai-whatif-section');
    const wifText  = document.getElementById('ai-whatif-text');
    const tsEl     = document.getElementById('ai-analysis-ts');
    const btn      = document.getElementById('arya-deep-analysis-btn');

    // Collect structured holdings from DOM (populated after file upload)
    const holdings = [];
    document.querySelectorAll('.h-row, .h-item, [data-symbol]').forEach(row => {
      // Safe span text extractor — returns '' if missing
      const spanText = (idx) => (row.querySelectorAll('span')[idx]?.textContent || '').trim();

      const sym    = (row.dataset.symbol || spanText(0)).replace(/[📈🛡️🧈]/g, '').trim().slice(0, 40);
      const valStr = (row.dataset.value  || spanText(1)).replace(/[₹,\s]/g, '');
      const pnlStr = (row.dataset.pnl    || spanText(2)).replace(/[₹,%\s]/g, '');
      const val    = Number(valStr);
      const pnl    = Number(pnlStr);

      if (sym && Number.isFinite(val) && val > 0 && holdings.length < 500) {
        holdings.push({
          symbol:         sym,
          value:          val,
          pnl_pct:        Number.isFinite(pnl) ? pnl : 0,
          unrealised_pnl: Number.isFinite(Number(row.dataset.pnlAbs)) ? Number(row.dataset.pnlAbs) : 0,
          sector:         (row.dataset.sector || '').slice(0, 80) || null,
          beta:           Number.isFinite(Number(row.dataset.beta)) ? Number(row.dataset.beta) : 1.0,
        });
      }
    });

    // Summary insight text is not a valid substitute for structured holdings.
    if (!holdings.length) {
      panel.style.display = 'block';
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
      textEl.textContent = 'The portfolio summary is not enough to calculate a reliable analysis. Upload a file with holding symbols and values.';
      return;
    }

    panel.style.display = 'block';
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    textEl.textContent  = '🧠 Arya portfolio analyse kar rahi hai…';
    metricsEl.replaceChildren();
    taxSec.style.display = 'none';
    wifSec.style.display = 'none';
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Analysing…'; }

    try {
      if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(location.hostname)) {
        textEl.textContent = 'Deep AI analysis is unavailable on this deployment because no authenticated production Portfolio Analyser endpoint is configured. The snapshot analytics above remain available.';
        return;
      }
      const resp = await fetch('http://127.0.0.1:8766/ai-analysis', {
        signal:  AbortSignal.timeout(90000),
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'omit',
        body:    JSON.stringify({
          holdings,
          what_if_drop_pct:   15,
        }),
      });

      if (!resp.ok) throw new Error(`Server error ${resp.status}`);
      const data = await resp.json();
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('Invalid response');

      // Render analysis text
      textEl.textContent = typeof data.analysis === 'string' ? data.analysis.slice(0, 20000) : 'Analysis unavailable';

      // Render metrics chips
      const m = data.metrics && typeof data.metrics === 'object' && !Array.isArray(data.metrics) ? data.metrics : {};
      const chips = [
        { label: 'Holdings',     val: m.total_holdings  },
        { label: 'HHI',          val: m.sector_hhi      },
        { label: 'Concentration',val: m.concentration   },
        { label: 'Dominant',     val: m.dominant_sector },
      ];
      metricsEl.replaceChildren();
      chips.filter(c => ['string', 'number'].includes(typeof c.val) && String(c.val).length <= 100).forEach(c => {
        const chip = document.createElement('div');
        chip.style.cssText = 'padding:8px 14px;border-radius:10px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);font-size:12px;white-space:nowrap;';
        const label = document.createElement('span'); label.style.color = 'rgba(255,255,255,0.58)'; label.textContent = `${c.label}:`;
        const value = document.createElement('span'); value.style.cssText = 'color:#fff;font-weight:600;margin-left:6px;'; value.textContent = String(c.val);
        chip.append(label, value); metricsEl.append(chip);
      });

      // Tax-loss harvesting section
      const tax = Array.isArray(m.tax_candidates) ? m.tax_candidates.slice(0, 100).filter(t => t && typeof t === 'object' && typeof t.symbol === 'string' && Number.isFinite(Number(t.pnl)) && Number.isFinite(Number(t.tax_save_estimate)) && Number(t.tax_save_estimate) >= 0) : [];
      if (tax.length) {
        taxSec.style.display  = 'block';
        taxTable.replaceChildren();
        tax.forEach(t => {
          const row = document.createElement('div'); row.style.cssText = 'display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.06);font-size:13px;';
          const values = [String(t.symbol).slice(0, 40), `Unrealised loss: ₹${Math.abs(Number(t.pnl)).toLocaleString('en-IN')}`, 'Tax impact varies'];
          values.forEach((value, i) => { const span = document.createElement('span'); span.style.color = ['#fff', '#ff6b6b', '#ffb400'][i]; if (i === 0) span.style.fontWeight = '600'; span.textContent = value; row.append(span); });
          taxTable.append(row);
        });
      }

      // What-if scenario
      const wi = m.what_if_scenario;
      if (wi && typeof wi === 'object' && Number.isFinite(Number(wi.estimated_loss)) && Number.isFinite(Number(wi.portfolio_value)) && Number.isFinite(Number(wi.loss_pct))) {
        wifSec.style.display = 'block';
        wifText.textContent = `⚠ ${String(wi.scenario || 'Illustrative market decline').slice(0, 160)} → portfolio value change ₹${Number(wi.estimated_loss).toLocaleString('en-IN')} (${Number(wi.loss_pct).toFixed(2)}% of ₹${Number(wi.portfolio_value).toLocaleString('en-IN')}). Illustrative scenario only; this is not a forecast or investment recommendation.`;
      }

      if (tsEl) tsEl.textContent = new Date().toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });

    } catch (err) {
      textEl.textContent = 'Portfolio Analyser could not complete this request. Check that its local service is running and try again.';
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '🧠 Analyse Portfolio (AI)'; }
    }
  };
});
