(function () {
  'use strict';

  var DEFAULT_CATEGORIES = ['Food', 'Transport', 'Fun'];

  var STORAGE_KEYS = {
    transactions: 'ebv_transactions',
    categories: 'ebv_custom_categories',
    limit: 'ebv_spending_limit',
    theme: 'ebv_theme'
  };

  var MONTH_NAMES = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember'
  ];

  var SHORT_MONTH_NAMES = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'Mei',
    'Jun',
    'Jul',
    'Agu',
    'Sep',
    'Okt',
    'Nov',
    'Des'
  ];

  var CHART_PALETTE = [
    '#2563eb',
    '#d97706',
    '#059669',
    '#dc2626',
    '#7c3aed',
    '#0891b2',
    '#db2777',
    '#65a30d'
  ];

  var rupiahFormatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });

  var percentFormatter = new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1
  });

  var state = {
    transactions: [],
    customCategories: [],
    spendingLimit: null,
    selectedMonthKey: '',
    sortOption: 'default',
    storageAvailable: true,
    corruptedKeys: new Set(),
    saveFailed: false,
    corruptionNotices: []
  };

  var chartInstance = null;
  var dom = {};

  function formatRupiah(amount) {
    return rupiahFormatter.format(amount);
  }

  function formatPercentage(amount, total) {
    if (total <= 0 || amount <= 0) {
      return '0%';
    }
    var pct = (amount / total) * 100;
    if (pct < 0.05) {
      return '<0,1%';
    }
    return percentFormatter.format(pct) + '%';
  }

  function formatDisplayDate(isoDate) {
    var parts = String(isoDate).split('-');
    if (parts.length !== 3) {
      return isoDate;
    }
    var day = Number(parts[2]);
    var monthShort = SHORT_MONTH_NAMES[Number(parts[1]) - 1];
    if (!day || !monthShort) {
      return isoDate;
    }
    return day + ' ' + monthShort + ' ' + parts[0];
  }

  function generateId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return 'tx-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);
  }

  function getLocalDateString(date) {
    var d = date || new Date();
    var year = d.getFullYear();
    var month = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  function getCurrentMonthKey(date) {
    return getLocalDateString(date).slice(0, 7);
  }

  function isValidCalendarDate(dateStr) {
    if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return false;
    }
    var parts = dateStr.split('-');
    var year = Number(parts[0]);
    var month = Number(parts[1]);
    var day = Number(parts[2]);
    if (month < 1 || month > 12 || day < 1 || day > 31) {
      return false;
    }
    var check = new Date(year, month - 1, day);
    return (
      check.getFullYear() === year &&
      check.getMonth() === month - 1 &&
      check.getDate() === day
    );
  }

  function parsePositiveSafeInt(rawValue) {
    if (rawValue === null || rawValue === undefined) {
      return null;
    }
    var trimmed = String(rawValue).trim();
    if (!/^[1-9]\d*$/.test(trimmed)) {
      return null;
    }
    var num = Number(trimmed);
    return Number.isSafeInteger(num) ? num : null;
  }

  function getAllCategories() {
    return DEFAULT_CATEGORIES.concat(state.customCategories);
  }

  function findDuplicateCategory(candidate) {
    var lower = candidate.toLowerCase();
    var all = getAllCategories();
    for (var i = 0; i < all.length; i++) {
      if (all[i].toLowerCase() === lower) {
        return all[i];
      }
    }
    return null;
  }

  function groupTotalsByCategory(list) {
    var totals = new Map();
    for (var i = 0; i < list.length; i++) {
      var tx = list[i];
      var current = totals.get(tx.category) || 0;
      totals.set(tx.category, current + tx.amount);
    }
    return totals;
  }

  function getTotalBalance() {
    var sum = 0;
    for (var i = 0; i < state.transactions.length; i++) {
      sum += state.transactions[i].amount;
    }
    return sum;
  }

  function getMonthTransactions(monthKey) {
    return state.transactions.filter(function (tx) {
      return tx.date.indexOf(monthKey) === 0;
    });
  }

  function getMonthTotal(monthKey) {
    var list = getMonthTransactions(monthKey);
    var sum = 0;
    for (var i = 0; i < list.length; i++) {
      sum += list[i].amount;
    }
    return sum;
  }

  function safeGetItem(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch (err) {
      return { ok: false, error: err };
    }
  }

  function safeSetItem(key, value) {
    try {
      localStorage.setItem(key, value);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err };
    }
  }

  function safeRemoveItem(key) {
    try {
      localStorage.removeItem(key);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err };
    }
  }

  function isValidTransactionRecord(item) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return false;
    }
    if (typeof item.id !== 'string' || item.id.trim().length === 0) {
      return false;
    }
    if (typeof item.name !== 'string' || item.name.trim().length === 0) {
      return false;
    }
    if (typeof item.amount !== 'number' || !Number.isSafeInteger(item.amount) || item.amount <= 0) {
      return false;
    }
    if (typeof item.category !== 'string' || item.category.trim().length === 0) {
      return false;
    }
    if (!isValidCalendarDate(item.date)) {
      return false;
    }
    return true;
  }

  function loadStateFromStorage() {
    state.storageAvailable = true;
    state.corruptedKeys.clear();
    state.saveFailed = false;
    state.corruptionNotices = [];

    var txRead = safeGetItem(STORAGE_KEYS.transactions);
    if (!txRead.ok) {
      state.storageAvailable = false;
      state.transactions = [];
      state.customCategories = [];
      state.spendingLimit = null;
      return;
    }

    if (txRead.value !== null) {
      try {
        var parsedTx = JSON.parse(txRead.value);
        if (!Array.isArray(parsedTx)) {
          state.corruptedKeys.add(STORAGE_KEYS.transactions);
          state.corruptionNotices.push(
            'Data transaksi tersimpan tidak valid. Aplikasi berjalan dengan daftar kosong tanpa menimpa data lama.'
          );
          state.transactions = [];
        } else {
          var validTx = [];
          var invalidCount = 0;
          for (var i = 0; i < parsedTx.length; i++) {
            var item = parsedTx[i];
            if (isValidTransactionRecord(item)) {
              validTx.push({
                id: item.id.trim(),
                name: item.name.trim(),
                amount: item.amount,
                category: item.category.trim(),
                date: item.date
              });
            } else {
              invalidCount++;
            }
          }
          state.transactions = validTx;
          if (invalidCount > 0) {
            state.corruptedKeys.add(STORAGE_KEYS.transactions);
            state.corruptionNotices.push(
              invalidCount + ' entri transaksi tidak valid diabaikan. Data mentah tidak ditimpa otomatis.'
            );
          }
        }
      } catch (e) {
        state.corruptedKeys.add(STORAGE_KEYS.transactions);
        state.corruptionNotices.push(
          'Format JSON transaksi rusak. Aplikasi berjalan di memori tanpa menimpa data lama.'
        );
        state.transactions = [];
      }
    }

    var catRead = safeGetItem(STORAGE_KEYS.categories);
    if (!catRead.ok) {
      state.storageAvailable = false;
      return;
    }

    if (catRead.value !== null) {
      try {
        var parsedCats = JSON.parse(catRead.value);
        if (!Array.isArray(parsedCats)) {
          state.corruptedKeys.add(STORAGE_KEYS.categories);
          state.corruptionNotices.push(
            'Data kategori custom tidak valid. Kategori bawaan tetap digunakan tanpa menimpa data lama.'
          );
          state.customCategories = [];
        } else {
          var validCats = [];
          var seenLower = new Set(
            DEFAULT_CATEGORIES.map(function (c) {
              return c.toLowerCase();
            })
          );
          var invalidCatCount = 0;
          for (var j = 0; j < parsedCats.length; j++) {
            var rawCat = parsedCats[j];
            if (typeof rawCat === 'string' && rawCat.trim().length > 0) {
              var cleanCat = rawCat.trim();
              var lowerCat = cleanCat.toLowerCase();
              if (!seenLower.has(lowerCat)) {
                seenLower.add(lowerCat);
                validCats.push(cleanCat);
              } else {
                invalidCatCount++;
              }
            } else {
              invalidCatCount++;
            }
          }
          state.customCategories = validCats;
          if (invalidCatCount > 0) {
            state.corruptedKeys.add(STORAGE_KEYS.categories);
            state.corruptionNotices.push(
              invalidCatCount + ' entri kategori custom tidak valid diabaikan tanpa menimpa data lama.'
            );
          }
        }
      } catch (e) {
        state.corruptedKeys.add(STORAGE_KEYS.categories);
        state.corruptionNotices.push(
          'Format JSON kategori custom rusak. Data lama tidak ditimpa otomatis.'
        );
        state.customCategories = [];
      }
    }

    var limitRead = safeGetItem(STORAGE_KEYS.limit);
    if (!limitRead.ok) {
      state.storageAvailable = false;
      return;
    }

    if (limitRead.value !== null) {
      var parsedLimit = parsePositiveSafeInt(limitRead.value);
      if (parsedLimit === null) {
        state.corruptedKeys.add(STORAGE_KEYS.limit);
        state.corruptionNotices.push(
          'Nilai batas pengeluaran tersimpan tidak valid. Batas dinonaktifkan sementara tanpa menimpa data lama.'
        );
        state.spendingLimit = null;
      } else {
        state.spendingLimit = parsedLimit;
      }
    }
  }

  function saveKey(key, rawString) {
    if (!state.storageAvailable) {
      renderStorageBanner();
      return false;
    }
    if (state.corruptedKeys.has(key)) {
      renderStorageBanner();
      return false;
    }
    var res = safeSetItem(key, rawString);
    if (!res.ok) {
      state.saveFailed = true;
      renderStorageBanner();
      return false;
    }
    if (state.saveFailed) {
      state.saveFailed = false;
      renderStorageBanner();
    }
    return true;
  }

  function handleResetCorruptedStorage() {
    var keysToReset = Array.from(state.corruptedKeys);
    var allSucceeded = true;

    for (var i = 0; i < keysToReset.length; i++) {
      var key = keysToReset[i];
      var res;
      if (key === STORAGE_KEYS.transactions) {
        res = safeSetItem(key, JSON.stringify(state.transactions));
      } else if (key === STORAGE_KEYS.categories) {
        res = safeSetItem(key, JSON.stringify(state.customCategories));
      } else if (key === STORAGE_KEYS.limit) {
        if (state.spendingLimit === null) {
          res = safeRemoveItem(key);
        } else {
          res = safeSetItem(key, String(state.spendingLimit));
        }
      } else {
        res = { ok: true };
      }

      if (res.ok) {
        state.corruptedKeys.delete(key);
      } else {
        allSucceeded = false;
      }
    }

    if (allSucceeded) {
      state.corruptionNotices = [];
      state.saveFailed = false;
    } else {
      state.saveFailed = true;
    }
    renderStorageBanner();
  }

  function renderStorageBanner() {
    var messages = [];

    if (!state.storageAvailable) {
      messages.push(
        'Local Storage tidak tersedia di browser ini. Aplikasi tetap berjalan di memori, namun perubahan akan hilang saat refresh.'
      );
    }

    for (var i = 0; i < state.corruptionNotices.length; i++) {
      messages.push(state.corruptionNotices[i]);
    }

    if (state.corruptedKeys.size > 0) {
      messages.push(
        'Perubahan pada data yang bermasalah hanya disimpan sementara di memori dan bisa hilang saat refresh sampai Anda memilih reset di bawah.'
      );
    }

    if (state.saveFailed) {
      messages.push(
        'Penyimpanan ke browser gagal (mis. kuota penuh atau diblokir). Perubahan saat ini tetap tampil namun bisa hilang saat refresh.'
      );
    }

    dom.storageBannerList.textContent = '';

    if (messages.length === 0) {
      dom.storageBanner.hidden = true;
      dom.storageResetBtn.hidden = true;
      return;
    }

    for (var j = 0; j < messages.length; j++) {
      var li = document.createElement('li');
      li.textContent = messages[j];
      dom.storageBannerList.appendChild(li);
    }

    dom.storageResetBtn.hidden = !(state.storageAvailable && state.corruptedKeys.size > 0);
    dom.storageBanner.hidden = false;
  }

  function setFieldError(inputEl, errorEl, message) {
    if (message) {
      inputEl.setAttribute('aria-invalid', 'true');
      errorEl.textContent = '✕ ' + message;
      errorEl.hidden = false;
    } else {
      inputEl.removeAttribute('aria-invalid');
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
  }

  function getActiveTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function syncThemeButton() {
    var current = getActiveTheme();
    var iconEl = dom.themeToggle.querySelector('.theme-icon');
    var labelEl = dom.themeToggle.querySelector('.theme-label');

    if (current === 'dark') {
      dom.themeToggle.setAttribute('aria-label', 'Aktifkan mode terang');
      iconEl.textContent = '☀️';
      labelEl.textContent = 'Mode Terang';
    } else {
      dom.themeToggle.setAttribute('aria-label', 'Aktifkan mode gelap');
      iconEl.textContent = '🌙';
      labelEl.textContent = 'Mode Gelap';
    }
  }

  function toggleTheme() {
    var next = getActiveTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    saveKey(STORAGE_KEYS.theme, next);
    syncThemeButton();
    updateChartThemeColors();
  }

  function renderTotalBalance() {
    dom.totalBalance.textContent = formatRupiah(getTotalBalance());
  }

  function renderCategoryDropdown() {
    var all = getAllCategories();
    var previousValue = dom.itemCategory.value;
    dom.itemCategory.textContent = '';

    for (var i = 0; i < all.length; i++) {
      var option = document.createElement('option');
      option.value = all[i];
      option.textContent = all[i];
      dom.itemCategory.appendChild(option);
    }

    if (previousValue && all.indexOf(previousValue) !== -1) {
      dom.itemCategory.value = previousValue;
    } else if (all.length > 0) {
      dom.itemCategory.value = all[0];
    }
  }

  function renderCategoryList() {
    var all = getAllCategories();
    dom.categoryList.textContent = '';

    for (var i = 0; i < all.length; i++) {
      var cat = all[i];
      var li = document.createElement('li');
      li.className = 'category-chip';

      var nameSpan = document.createElement('span');
      nameSpan.textContent = cat;
      li.appendChild(nameSpan);

      if (DEFAULT_CATEGORIES.indexOf(cat) !== -1) {
        var badge = document.createElement('span');
        badge.className = 'category-badge';
        badge.textContent = 'Bawaan';
        li.appendChild(badge);
      }

      dom.categoryList.appendChild(li);
    }
  }

  function populateMonthOptions() {
    dom.summaryMonth.textContent = '';
    for (var i = 0; i < MONTH_NAMES.length; i++) {
      var opt = document.createElement('option');
      opt.value = String(i + 1).padStart(2, '0');
      opt.textContent = MONTH_NAMES[i];
      dom.summaryMonth.appendChild(opt);
    }
  }

  function renderYearOptions() {
    var currentYear = String(new Date().getFullYear());
    var yearSet = new Set([currentYear]);

    for (var i = 0; i < state.transactions.length; i++) {
      yearSet.add(state.transactions[i].date.slice(0, 4));
    }

    var years = Array.from(yearSet).sort().reverse();
    dom.summaryYear.textContent = '';

    for (var j = 0; j < years.length; j++) {
      var opt = document.createElement('option');
      opt.value = years[j];
      opt.textContent = years[j];
      dom.summaryYear.appendChild(opt);
    }

    var selectedParts = state.selectedMonthKey.split('-');
    var selectedYear = selectedParts[0];
    var selectedMonth = selectedParts[1];

    if (years.indexOf(selectedYear) === -1) {
      state.selectedMonthKey = getCurrentMonthKey();
      selectedParts = state.selectedMonthKey.split('-');
      selectedYear = selectedParts[0];
      selectedMonth = selectedParts[1];
    }

    dom.summaryYear.value = selectedYear;
    dom.summaryMonth.value = selectedMonth;
  }

  function formatMonthKeyLabel(monthKey) {
    var parts = monthKey.split('-');
    var year = parts[0];
    var monthIndex = Number(parts[1]) - 1;
    var monthName = MONTH_NAMES[monthIndex] || parts[1];
    return monthName + ' ' + year;
  }

  function renderMonthlySummary() {
    var monthTx = getMonthTransactions(state.selectedMonthKey);
    var periodLabel = formatMonthKeyLabel(state.selectedMonthKey);
    dom.summaryContent.textContent = '';

    if (monthTx.length === 0) {
      var empty = document.createElement('div');
      empty.className = 'empty-state';

      var icon = document.createElement('span');
      icon.className = 'empty-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '📅';

      var text = document.createElement('p');
      text.textContent = 'Belum ada pengeluaran pada ' + periodLabel + '.';

      empty.appendChild(icon);
      empty.appendChild(text);
      dom.summaryContent.appendChild(empty);
      return;
    }

    var monthTotal = getMonthTotal(state.selectedMonthKey);

    var totalRow = document.createElement('div');
    totalRow.className = 'summary-total-row';

    var labelEl = document.createElement('span');
    labelEl.className = 'summary-period-label';
    labelEl.textContent = 'Total ' + periodLabel;

    var valueEl = document.createElement('span');
    valueEl.className = 'summary-total-value';
    valueEl.textContent = formatRupiah(monthTotal);

    totalRow.appendChild(labelEl);
    totalRow.appendChild(valueEl);
    dom.summaryContent.appendChild(totalRow);

    var grouped = groupTotalsByCategory(monthTx);
    var listEl = document.createElement('ul');
    listEl.className = 'summary-breakdown';
    listEl.setAttribute('aria-label', 'Rincian pengeluaran per kategori untuk ' + periodLabel);

    grouped.forEach(function (amount, category) {
      var li = document.createElement('li');
      li.className = 'summary-cat-row';

      var catName = document.createElement('span');
      catName.className = 'summary-cat-name';
      catName.textContent = category;

      var catAmount = document.createElement('span');
      catAmount.className = 'summary-cat-amount';
      catAmount.textContent = formatRupiah(amount);

      li.appendChild(catName);
      li.appendChild(catAmount);
      listEl.appendChild(li);
    });

    dom.summaryContent.appendChild(listEl);
  }

  function syncLimitInput() {
    dom.limitInput.value = state.spendingLimit !== null ? String(state.spendingLimit) : '';
  }

  function renderSpendingLimitStatus() {
    dom.limitStatus.textContent = '';

    var box = document.createElement('div');

    if (state.spendingLimit === null) {
      box.className = 'limit-box limit-box--unset';
      var unsetText = document.createElement('p');
      unsetText.textContent =
        'Batas pengeluaran bulanan belum ditetapkan. Masukkan nominal di atas untuk mulai memantau.';
      box.appendChild(unsetText);
      dom.limitStatus.appendChild(box);
      return;
    }

    var periodLabel = formatMonthKeyLabel(state.selectedMonthKey);
    var monthTotal = getMonthTotal(state.selectedMonthKey);
    var isOverLimit = monthTotal > state.spendingLimit;

    box.className = isOverLimit ? 'limit-box limit-box--over' : 'limit-box limit-box--ok';

    var icon = document.createElement('span');
    icon.className = 'status-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = isOverLimit ? '⚠' : '✓';

    var body = document.createElement('div');

    var title = document.createElement('p');
    title.className = 'limit-box-title';
    title.textContent = isOverLimit
      ? 'Batas bulanan terlampaui (' + periodLabel + ')'
      : 'Pengeluaran masih dalam batas (' + periodLabel + ')';

    var detail = document.createElement('p');
    detail.className = 'limit-box-detail';
    if (isOverLimit) {
      var diff = monthTotal - state.spendingLimit;
      detail.textContent =
        'Pengeluaran ' +
        formatRupiah(monthTotal) +
        ' melebihi batas ' +
        formatRupiah(state.spendingLimit) +
        ' sebesar ' +
        formatRupiah(diff) +
        '.';
    } else {
      detail.textContent =
        'Pengeluaran ' +
        formatRupiah(monthTotal) +
        ' dari batas bulanan ' +
        formatRupiah(state.spendingLimit) +
        '.';
    }

    body.appendChild(title);
    body.appendChild(detail);
    box.appendChild(icon);
    box.appendChild(body);
    dom.limitStatus.appendChild(box);
  }

  function getThemeChartColors() {
    var styles = getComputedStyle(document.documentElement);
    return {
      surface: styles.getPropertyValue('--color-surface').trim() || '#ffffff',
      textPrimary: styles.getPropertyValue('--color-text-primary').trim() || '#16191f',
      border: styles.getPropertyValue('--color-border').trim() || '#d4dae3'
    };
  }

  function updateChartThemeColors() {
    if (!chartInstance) {
      return;
    }
    var colors = getThemeChartColors();
    chartInstance.data.datasets[0].borderColor = colors.surface;
    chartInstance.options.plugins.tooltip.backgroundColor = colors.surface;
    chartInstance.options.plugins.tooltip.titleColor = colors.textPrimary;
    chartInstance.options.plugins.tooltip.bodyColor = colors.textPrimary;
    chartInstance.options.plugins.tooltip.borderColor = colors.border;
    chartInstance.update();
  }

  function renderChartLegend(entries, totalBalance) {
    dom.chartLegend.textContent = '';

    for (var i = 0; i < entries.length; i++) {
      var category = entries[i][0];
      var amount = entries[i][1];
      var color = CHART_PALETTE[i % CHART_PALETTE.length];

      var li = document.createElement('li');
      li.className = 'chart-legend-item';

      var left = document.createElement('span');
      left.className = 'chart-legend-left';

      var swatch = document.createElement('span');
      swatch.className = 'chart-swatch';
      swatch.setAttribute('aria-hidden', 'true');
      swatch.style.backgroundColor = color;

      var nameEl = document.createElement('span');
      nameEl.className = 'chart-legend-name';
      nameEl.textContent = category;

      left.appendChild(swatch);
      left.appendChild(nameEl);

      var pctEl = document.createElement('span');
      pctEl.className = 'chart-legend-pct';
      pctEl.textContent = formatPercentage(amount, totalBalance);

      li.appendChild(left);
      li.appendChild(pctEl);
      dom.chartLegend.appendChild(li);
    }

    dom.chartLegend.hidden = false;
  }

  function renderChartAndLegend() {
    var totalBalance = getTotalBalance();

    if (state.transactions.length === 0) {
      if (chartInstance) {
        chartInstance.destroy();
        chartInstance = null;
      }
      dom.chartCanvasWrap.hidden = true;
      dom.chartFallback.hidden = true;
      dom.chartLegend.hidden = true;
      dom.chartLegend.textContent = '';
      dom.chartEmpty.hidden = false;
      return;
    }

    dom.chartEmpty.hidden = true;

    var grouped = groupTotalsByCategory(state.transactions);
    var entries = Array.from(grouped.entries());
    var labels = entries.map(function (entry) {
      return entry[0];
    });
    var dataValues = entries.map(function (entry) {
      return entry[1];
    });
    var sliceColors = entries.map(function (_entry, idx) {
      return CHART_PALETTE[idx % CHART_PALETTE.length];
    });

    renderChartLegend(entries, totalBalance);

    if (typeof window.Chart !== 'function') {
      dom.chartCanvasWrap.hidden = true;
      dom.chartFallback.hidden = false;
      return;
    }

    dom.chartFallback.hidden = true;
    dom.chartCanvasWrap.hidden = false;

    var themeColors = getThemeChartColors();

    if (!chartInstance) {
      chartInstance = new window.Chart(dom.expenseChart, {
        type: 'pie',
        data: {
          labels: labels,
          datasets: [
            {
              data: dataValues,
              backgroundColor: sliceColors,
              borderColor: themeColors.surface,
              borderWidth: 2
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              backgroundColor: themeColors.surface,
              titleColor: themeColors.textPrimary,
              bodyColor: themeColors.textPrimary,
              borderColor: themeColors.border,
              borderWidth: 1,
              callbacks: {
                label: function (ctx) {
                  var value = ctx.parsed || 0;
                  var total = getTotalBalance();
                  return (
                    ' ' +
                    ctx.label +
                    ': ' +
                    formatRupiah(value) +
                    ' (' +
                    formatPercentage(value, total) +
                    ')'
                  );
                }
              }
            }
          }
        }
      });
    } else {
      chartInstance.data.labels = labels;
      chartInstance.data.datasets[0].data = dataValues;
      chartInstance.data.datasets[0].backgroundColor = sliceColors;
      chartInstance.data.datasets[0].borderColor = themeColors.surface;
      chartInstance.update();
    }
  }

  function getSortedTransactionsForDisplay() {
    var displayList = state.transactions.slice();
    switch (state.sortOption) {
      case 'amount-asc':
        displayList.sort(function (a, b) {
          return a.amount - b.amount;
        });
        break;
      case 'amount-desc':
        displayList.sort(function (a, b) {
          return b.amount - a.amount;
        });
        break;
      case 'category-az':
        displayList.sort(function (a, b) {
          return a.category.localeCompare(b.category, 'id-ID');
        });
        break;
      case 'category-za':
        displayList.sort(function (a, b) {
          return b.category.localeCompare(a.category, 'id-ID');
        });
        break;
      default:
        displayList.reverse();
        break;
    }
    return displayList;
  }

  function renderTransactionList() {
    dom.transactionList.textContent = '';

    if (state.transactions.length === 0) {
      var empty = document.createElement('div');
      empty.className = 'empty-state';

      var icon = document.createElement('span');
      icon.className = 'empty-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = '📋';

      var msg = document.createElement('p');
      msg.textContent = 'Belum ada transaksi. Tambahkan pengeluaran pertama Anda pada formulir di atas.';

      empty.appendChild(icon);
      empty.appendChild(msg);
      dom.transactionList.appendChild(empty);
      return;
    }

    var displayList = getSortedTransactionsForDisplay();
    var fragment = document.createDocumentFragment();

    for (var i = 0; i < displayList.length; i++) {
      var tx = displayList[i];

      var row = document.createElement('div');
      row.className = 'transaction-item';

      var main = document.createElement('div');
      main.className = 'tx-main';

      var nameEl = document.createElement('span');
      nameEl.className = 'tx-name';
      nameEl.textContent = tx.name;

      var meta = document.createElement('div');
      meta.className = 'tx-meta';

      var catEl = document.createElement('span');
      catEl.className = 'tx-category';
      catEl.textContent = tx.category;

      var dateEl = document.createElement('time');
      dateEl.className = 'tx-date';
      dateEl.setAttribute('datetime', tx.date);
      dateEl.textContent = formatDisplayDate(tx.date);

      meta.appendChild(catEl);
      meta.appendChild(dateEl);
      main.appendChild(nameEl);
      main.appendChild(meta);

      var actions = document.createElement('div');
      actions.className = 'tx-actions';

      var amountEl = document.createElement('span');
      amountEl.className = 'tx-amount';
      amountEl.textContent = formatRupiah(tx.amount);

      var deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'tx-delete';
      deleteBtn.setAttribute('data-id', tx.id);
      deleteBtn.setAttribute('aria-label', 'Hapus transaksi ' + tx.name);
      deleteBtn.textContent = '✕';

      actions.appendChild(amountEl);
      actions.appendChild(deleteBtn);

      row.appendChild(main);
      row.appendChild(actions);
      fragment.appendChild(row);
    }

    dom.transactionList.appendChild(fragment);
  }

  function handleTransactionSubmit(event) {
    event.preventDefault();

    var rawName = dom.itemName.value;
    var trimmedName = rawName.trim();
    var parsedAmount = parsePositiveSafeInt(dom.itemAmount.value);
    var selectedCategory = dom.itemCategory.value;
    var allCategories = getAllCategories();

    var hasError = false;
    var firstInvalidEl = null;

    if (trimmedName.length === 0) {
      setFieldError(dom.itemName, dom.nameError, 'Nama item wajib diisi.');
      hasError = true;
      firstInvalidEl = firstInvalidEl || dom.itemName;
    } else {
      setFieldError(dom.itemName, dom.nameError, '');
    }

    if (parsedAmount === null) {
      setFieldError(
        dom.itemAmount,
        dom.amountError,
        'Masukkan bilangan bulat positif yang valid (contoh: 25000).'
      );
      hasError = true;
      firstInvalidEl = firstInvalidEl || dom.itemAmount;
    } else {
      setFieldError(dom.itemAmount, dom.amountError, '');
    }

    if (allCategories.indexOf(selectedCategory) === -1) {
      setFieldError(dom.itemCategory, dom.categoryError, 'Pilih kategori yang tersedia.');
      hasError = true;
      firstInvalidEl = firstInvalidEl || dom.itemCategory;
    } else {
      setFieldError(dom.itemCategory, dom.categoryError, '');
    }

    if (hasError) {
      if (firstInvalidEl) {
        firstInvalidEl.focus();
      }
      return;
    }

    var newTx = {
      id: generateId(),
      name: trimmedName,
      amount: parsedAmount,
      category: selectedCategory,
      date: getLocalDateString()
    };

    state.transactions.push(newTx);
    saveKey(STORAGE_KEYS.transactions, JSON.stringify(state.transactions));

    renderTotalBalance();
    renderChartAndLegend();
    renderTransactionList();
    renderYearOptions();
    renderMonthlySummary();
    renderSpendingLimitStatus();

    dom.transactionForm.reset();
    renderCategoryDropdown();
    dom.itemName.focus();
  }

  function handleTransactionDeleteClick(event) {
    var deleteBtn = event.target.closest('.tx-delete');
    if (!deleteBtn) {
      return;
    }

    var txId = deleteBtn.getAttribute('data-id');
    var nextTransactions = state.transactions.filter(function (tx) {
      return tx.id !== txId;
    });

    if (nextTransactions.length === state.transactions.length) {
      return;
    }

    state.transactions = nextTransactions;
    saveKey(STORAGE_KEYS.transactions, JSON.stringify(state.transactions));

    renderTotalBalance();
    renderChartAndLegend();
    renderTransactionList();
    renderYearOptions();
    renderMonthlySummary();
    renderSpendingLimitStatus();
  }

  function handleCategorySubmit(event) {
    event.preventDefault();

    var trimmed = dom.newCategoryInput.value.trim();
    if (trimmed.length === 0) {
      setFieldError(dom.newCategoryInput, dom.catError, 'Nama kategori tidak boleh kosong.');
      dom.newCategoryInput.focus();
      return;
    }

    var existing = findDuplicateCategory(trimmed);
    if (existing !== null) {
      setFieldError(
        dom.newCategoryInput,
        dom.catError,
        'Kategori "' + existing + '" sudah tersedia.'
      );
      dom.newCategoryInput.focus();
      return;
    }

    setFieldError(dom.newCategoryInput, dom.catError, '');
    state.customCategories.push(trimmed);
    saveKey(STORAGE_KEYS.categories, JSON.stringify(state.customCategories));

    renderCategoryDropdown();
    renderCategoryList();

    dom.newCategoryInput.value = '';
    dom.newCategoryInput.focus();
  }

  function handleLimitSubmit(event) {
    event.preventDefault();

    var parsedLimit = parsePositiveSafeInt(dom.limitInput.value);
    if (parsedLimit === null) {
      setFieldError(
        dom.limitInput,
        dom.limitError,
        'Masukkan batas berupa bilangan bulat positif yang valid.'
      );
      dom.limitInput.focus();
      return;
    }

    setFieldError(dom.limitInput, dom.limitError, '');
    state.spendingLimit = parsedLimit;
    saveKey(STORAGE_KEYS.limit, String(parsedLimit));

    syncLimitInput();
    renderSpendingLimitStatus();
  }

  function handlePeriodChange() {
    state.selectedMonthKey = dom.summaryYear.value + '-' + dom.summaryMonth.value;
    renderMonthlySummary();
    renderSpendingLimitStatus();
  }

  function handleSortChange() {
    state.sortOption = dom.sortSelect.value;
    renderTransactionList();
  }

  function cacheDom() {
    dom.themeToggle = document.getElementById('theme-toggle');
    dom.storageBanner = document.getElementById('storage-banner');
    dom.storageBannerList = document.getElementById('storage-banner-list');
    dom.storageResetBtn = document.getElementById('storage-reset-btn');
    dom.totalBalance = document.getElementById('total-balance');
    dom.limitForm = document.getElementById('limit-form');
    dom.limitInput = document.getElementById('limit-input');
    dom.limitError = document.getElementById('limit-error');
    dom.limitStatus = document.getElementById('limit-status');
    dom.summaryMonth = document.getElementById('summary-month');
    dom.summaryYear = document.getElementById('summary-year');
    dom.summaryContent = document.getElementById('summary-content');
    dom.transactionForm = document.getElementById('transaction-form');
    dom.itemName = document.getElementById('item-name');
    dom.nameError = document.getElementById('name-error');
    dom.itemAmount = document.getElementById('item-amount');
    dom.amountError = document.getElementById('amount-error');
    dom.itemCategory = document.getElementById('item-category');
    dom.categoryError = document.getElementById('category-error');
    dom.chartEmpty = document.getElementById('chart-empty');
    dom.chartFallback = document.getElementById('chart-fallback');
    dom.chartCanvasWrap = document.getElementById('chart-canvas-wrap');
    dom.expenseChart = document.getElementById('expense-chart');
    dom.chartLegend = document.getElementById('chart-legend');
    dom.categoryForm = document.getElementById('category-form');
    dom.newCategoryInput = document.getElementById('new-category-input');
    dom.catError = document.getElementById('cat-error');
    dom.categoryList = document.getElementById('category-list');
    dom.sortSelect = document.getElementById('sort-select');
    dom.transactionList = document.getElementById('transaction-list');
  }

  function bindEvents() {
    dom.themeToggle.addEventListener('click', toggleTheme);
    dom.storageResetBtn.addEventListener('click', handleResetCorruptedStorage);

    dom.transactionForm.addEventListener('submit', handleTransactionSubmit);
    dom.itemName.addEventListener('input', function () {
      setFieldError(dom.itemName, dom.nameError, '');
    });
    dom.itemAmount.addEventListener('input', function () {
      setFieldError(dom.itemAmount, dom.amountError, '');
    });
    dom.itemCategory.addEventListener('change', function () {
      setFieldError(dom.itemCategory, dom.categoryError, '');
    });

    dom.transactionList.addEventListener('click', handleTransactionDeleteClick);

    dom.categoryForm.addEventListener('submit', handleCategorySubmit);
    dom.newCategoryInput.addEventListener('input', function () {
      setFieldError(dom.newCategoryInput, dom.catError, '');
    });

    dom.limitForm.addEventListener('submit', handleLimitSubmit);
    dom.limitInput.addEventListener('input', function () {
      setFieldError(dom.limitInput, dom.limitError, '');
    });

    dom.summaryMonth.addEventListener('change', handlePeriodChange);
    dom.summaryYear.addEventListener('change', handlePeriodChange);
    dom.sortSelect.addEventListener('change', handleSortChange);
  }

  function init() {
    cacheDom();
    loadStateFromStorage();
    state.selectedMonthKey = getCurrentMonthKey();

    syncThemeButton();
    renderStorageBanner();
    populateMonthOptions();
    renderYearOptions();
    renderCategoryDropdown();
    renderCategoryList();
    renderTotalBalance();
    renderMonthlySummary();
    syncLimitInput();
    renderSpendingLimitStatus();
    renderChartAndLegend();
    renderTransactionList();
    bindEvents();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
