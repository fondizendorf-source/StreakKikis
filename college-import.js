'use strict';

/*
 * Импорт расписания колледжа в CampusStreak.
 * Занятия хранятся в существующем объекте days по точным датам:
 * поэтому штатный экспорт JSON продолжает включать расписание.
 */

(() => {
  let pendingCollegeImport = null;

  const get = (selector) => document.querySelector(selector);
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function setMessage(message, type) {
    const node = get('#collegeImportMessage');
    if (!node) return;
    node.textContent = message;
    node.classList.toggle('is-error', type === 'error');
    node.classList.toggle('is-success', type === 'success');
  }

  function setPending(parsed) {
    pendingCollegeImport = parsed;
    const button = get('[data-apply-college-schedule]');
    if (button) button.disabled = !parsed || !parsed.items.length;
  }

  function cellText(cell) {
    if (!cell) return '';
    const clone = cell.cloneNode(true);
    all('br', clone).forEach((br) => br.replaceWith('\n'));
    return String(clone.textContent || '')
      .replace(/\u00a0/g, ' ')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{2,}/g, '\n')
      .trim();
  }

  function guessYear(source) {
    const match = String(source || '').match(/\b\d{1,2}[./]\d{1,2}[./](20\d{2})\b/);
    return match ? Number(match[1]) : new Date().getFullYear();
  }

  function dateFromText(value, fallbackYear) {
    const match = String(value || '').match(/\b(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?\b/);
    if (!match) return '';
    const day = Number(match[1]);
    const month = Number(match[2]);
    let year = match[3] ? Number(match[3]) : fallbackYear;
    if (year < 100) year += 2000;
    if (!match[3]) {
      const currentMonth = new Date().getMonth() + 1;
      if (month < currentMonth - 6) year += 1;
      if (month > currentMonth + 6) year -= 1;
    }
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return '';
    return year + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
  }

  function lessonNumberFromText(value) {
    const match = String(value || '').match(/\b(\d{1,2})\b/);
    return match ? Number(match[1]) : null;
  }

  function isRoomLine(value) {
    return /^(?:(?:ауд(?:итория)?|каб(?:инет)?)\.?\s*)?\d{1,4}(?:[-/]\d{1,4})?[а-яa-z]?$/i.test(String(value || '').trim());
  }

  function isTeacherLine(value) {
    const line = String(value || '').trim();
    return /^[А-ЯЁ][а-яё-]+\s+[А-ЯЁ]\.?\s*[А-ЯЁ]?\.?$/u.test(line) ||
      /^[А-ЯЁ][а-яё-]+\s+[А-ЯЁ][а-яё-]+$/u.test(line);
  }

  function parseCell(cellOrText) {
    const element = cellOrText && typeof cellOrText.querySelectorAll === 'function';
    const raw = element ? cellText(cellOrText) : String(cellOrText || '');
    const lines = raw.split(/\r?\n/).map((line) => line.replace(/\s+/g, ' ').trim()).filter(Boolean);
    let subject = '';
    let room = '';
    let teacher = '';
    let journalUrl = '';

    if (element) {
      const links = all('a', cellOrText).map((anchor) => ({
        text: String(anchor.textContent || '').trim(),
        title: String(anchor.getAttribute('title') || ''),
        href: anchor.getAttribute('href') || ''
      })).filter((link) => link.text);

      const roomLink = links.find((link) => /аудитор|кабинет/i.test(link.title));
      const teacherLink = links.find((link) => /преподав|teacher/i.test(link.title) || isTeacherLine(link.text));
      const subjectLink = links.find((link) => link !== roomLink && link !== teacherLink);

      if (subjectLink) {
        subject = subjectLink.text;
        journalUrl = subjectLink.href;
      }
      if (roomLink) room = roomLink.text;
      if (teacherLink) teacher = teacherLink.text;
    }

    if (!room) {
      const roomLine = lines.find(isRoomLine);
      if (roomLine) room = roomLine.replace(/^(?:ауд(?:итория)?|каб(?:инет)?)\.?\s*/i, '');
    }
    if (!teacher) teacher = lines.find(isTeacherLine) || '';
    if (!subject) subject = lines.find((line) => !isRoomLine(line) && !isTeacherLine(line)) || '';

    if (lines.length === 1 && (!room || !teacher)) {
      const combined = lines[0].match(/^(.*?)\s+(\d{2,4}[а-яa-z]?)\s+([А-ЯЁ][а-яё-]+\s+[А-ЯЁ]\.?\s*[А-ЯЁ]?\.?)$/u);
      if (combined) {
        subject = subject || combined[1].trim();
        room = room || combined[2].trim();
        teacher = teacher || combined[3].trim();
      }
    }

    return {
      subject: cleanText(subject, 100),
      room: cleanText(room, 24),
      teacher: cleanText(teacher, 100),
      journalUrl: /^https?:\/\//i.test(journalUrl) ? journalUrl : ''
    };
  }

  function expandTable(table) {
    const matrix = [];
    Array.from(table.rows).forEach((row, rowIndex) => {
      matrix[rowIndex] ||= [];
      let columnIndex = 0;
      Array.from(row.cells).forEach((cell) => {
        while (matrix[rowIndex][columnIndex]) columnIndex += 1;
        const rowSpan = Math.max(1, Number(cell.rowSpan) || 1);
        const colSpan = Math.max(1, Number(cell.colSpan) || 1);
        for (let r = rowIndex; r < rowIndex + rowSpan; r += 1) {
          matrix[r] ||= [];
          for (let c = columnIndex; c < columnIndex + colSpan; c += 1) matrix[r][c] = cell;
        }
        columnIndex += colSpan;
      });
    });
    return matrix;
  }

  function findHtmlSchedule(doc) {
    const tables = all('table', doc);
    const pageText = doc.body ? doc.body.textContent : '';
    const year = guessYear(pageText);

    const pairNumber = (value) => {
      const match = String(value || '').replace(/\\u00a0/g, ' ').trim()
        .match(/^(?:№|#)?\\s*(\\d{1,2})(?:\\s*(?:пара|занятие))?[.)]?\\s*$/i);
      if (!match) return null;
      const number = Number(match[1]);
      return number >= 1 && number <= 20 ? number : null;
    };

    const isFirstSubgroupHeader = (value) => {
      const label = String(value || '').toLowerCase().replace(/ё/g, 'е').replace(/\\s+/g, ' ').trim();
      return label === '1' ||
        /(?:^|\\s)(?:1(?:\\s*[-–]?\\s*я)?|первая)\\s*(?:подгрупп\\w*|групп\\w*)/.test(label) ||
        /(?:подгрупп\\w*|групп\\w*)\\s*(?:№\\s*)?1(?:\\s|$)/.test(label) ||
        /^1\\s*подгр\\.?$/.test(label);
    };

    for (const table of tables) {
      const matrix = expandTable(table);
      const width = Math.max(0, ...matrix.map((row) => row.length));
      if (!matrix.length || width < 3) continue;

      let dayColumn = -1;
      let pairColumn = -1;
      let headerRow = -1;
      let subgroupColumn = -1;
      let lastHeaderRow = -1;
      let timeColumn = -1;

      // Вариант 1: таблица содержит строку с явными заголовками.
      for (let r = 0; r < Math.min(matrix.length, 12); r += 1) {
        const labels = (matrix[r] || []).map((cell) =>
          cellText(cell).toLowerCase().replace(/\\s+/g, ' ').trim()
        );
        const day = labels.findIndex((label) => /день|дата/.test(label));
        const pair = labels.findIndex((label) => /пара|номер занятия|№/.test(label));
        if (day >= 0 && pair >= 0) {
          dayColumn = day;
          pairColumn = pair;
          headerRow = r;
          break;
        }
      }

      if (headerRow >= 0) {
        lastHeaderRow = headerRow;
        for (let r = headerRow; r < Math.min(matrix.length, headerRow + 9); r += 1) {
          const row = matrix[r] || [];
          const column = row.findIndex((cell, index) =>
            index > pairColumn && cell && isFirstSubgroupHeader(cellText(cell))
          );
          if (column >= 0) {
            subgroupColumn = column;
            lastHeaderRow = r;
            break;
          }
        }
        const headerLabels = matrix[headerRow] || [];
        timeColumn = headerLabels.findIndex((cell) => /время/i.test(cellText(cell)));
      } else {
        // Вариант 2: сайт может отдавать таблицу без строки заголовков.
        // Выбираем столбец с наибольшим числом дат, а затем ближайший
        // подходящий столбец с номерами пар (1, 2, 3... или «№ 1»).
        const dateScores = Array(width).fill(0);
        matrix.forEach((row) => row.forEach((cell, column) => {
          if (dateFromText(cellText(cell), year)) dateScores[column] += 1;
        }));
        dayColumn = dateScores.reduce((best, score, column) =>
          score > (dateScores[best] || 0) ? column : best, -1
        );
        if (dayColumn < 0 || dateScores[dayColumn] < 1) continue;

        let bestPairScore = 0;
        for (let column = dayColumn + 1; column < width; column += 1) {
          const score = matrix.reduce((sum, row) =>
            sum + (pairNumber(cellText(row[column])) ? 1 : 0), 0
          );
          if (score > bestPairScore) {
            bestPairScore = score;
            pairColumn = column;
          }
        }
        if (pairColumn < 0 || bestPairScore < 1) continue;
        lastHeaderRow = -1;
      }

      if (dayColumn < 0 || pairColumn < 0) continue;

      // Самый надёжный признак предметной колонки — ссылка журнала занятий.
      // Если их несколько, первая после номера пары относится к подгруппе 1.
      if (subgroupColumn < 0) {
        for (let column = pairColumn + 1; column < width; column += 1) {
          const journalLinks = matrix.reduce((sum, row) => {
            const cell = row[column];
            if (!cell || typeof cell.querySelectorAll !== 'function') return sum;
            return sum + all('a', cell).filter((anchor) =>
              /журнал занятий/i.test(anchor.getAttribute('title') || '')
            ).length;
          }, 0);
          if (journalLinks > 0) {
            subgroupColumn = column;
            break;
          }
        }
      }

      // Последний резервный вариант: первый столбец сразу после номера пары.
      if (subgroupColumn < 0) subgroupColumn = pairColumn + 1;
      if (subgroupColumn >= width) continue;

      const items = [];
      const dates = new Set();
      let activeDate = '';
      const firstDataRow = Math.max(0, lastHeaderRow + 1);

      for (let r = firstDataRow; r < matrix.length; r += 1) {
        const row = matrix[r] || [];
        const foundDate = dateFromText(cellText(row[dayColumn]), year) ||
          row.slice(0, pairColumn)
            .map(cellText)
            .map((value) => dateFromText(value, year))
            .find(Boolean) || '';
        if (foundDate) activeDate = foundDate;
        if (!activeDate) continue;

        const number = pairNumber(cellText(row[pairColumn]));
        if (!number) continue;

        const details = parseCell(row[subgroupColumn]);
        if (!details.subject) continue;

        const item = {
          date: activeDate,
          lessonNumber: number,
          time: timeColumn >= 0 ? cleanTime(cellText(row[timeColumn])) : '',
          subject: details.subject,
          room: details.room,
          teacher: details.teacher,
          journalUrl: details.journalUrl,
          group: '',
          subgroup: 1
        };

        items.push(item);
        dates.add(activeDate);
      }

      if (items.length) {
        return {
          items,
          dates: Array.from(dates).sort(),
          inferredDates: []
        };
      }
    }
    return null;
  }

  function cleanMarkdownText(value) {
    return String(value || '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/&nbsp;|&#xA0;|&#160;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#0?39;|&apos;/gi, "'")
      .replace(/\*\*/g, '')
      .replace(/__/g, '')
      .replace(/^\s+|\s+$/g, '');
  }

  function parseMarkdownCell(value) {
    const raw = String(value || '');
    const links = [];
    const linkPattern = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)(?:\s+"([^"]*)")?\)/g;
    let match;

    while ((match = linkPattern.exec(raw))) {
      links.push({
        text: cleanMarkdownText(match[1]),
        href: match[2],
        title: match[3] || ''
      });
    }

    const journal = links.find((link) => /журнал занятий/i.test(link.title));
    const roomLink = links.find((link) => /расписание аудитории/i.test(link.title));
    const teacherLink = links.find((link) => /расписание преподавателя/i.test(link.title));
    const subjectLink = journal || links.find((link) => link !== roomLink && link !== teacherLink);

    let fallback = cleanMarkdownText(raw.replace(linkPattern, ' '));
    fallback = fallback.replace(/\s+/g, ' ').trim();

    return {
      subject: cleanText(subjectLink ? subjectLink.text : fallback, 100),
      room: cleanText(roomLink ? roomLink.text : '', 24),
      teacher: cleanText(teacherLink ? teacherLink.text : '', 100),
      journalUrl: journal ? journal.href : ''
    };
  }

  function splitMarkdownRow(line) {
    let value = String(line || '').trim();
    if (!value.startsWith('|')) return null;
    if (value.endsWith('|')) value = value.slice(0, -1);
    value = value.slice(1);
    return value.split('|').map((cell) => cell.trim());
  }

  function isMarkdownSeparator(cells) {
    return cells.length > 0 && cells.every((cell) =>
      /^:?-{3,}:?$/.test(cell.replace(/\s/g, ''))
    );
  }

  function parseMarkdownSchedule(source) {
    const lines = String(source || '').replace(/\r/g, '').split('\n');
    const rows = [];

    lines.forEach((line) => {
      const cells = splitMarkdownRow(line);
      if (!cells || isMarkdownSeparator(cells)) return;
      rows.push(cells);
    });
    if (!rows.length) return null;

    const year = guessYear(source);
    const items = [];
    const dates = new Set();
    const firstDayRows = [];
    let inferredDateValue = '';
    let activeDate = '';

    rows.forEach((cells) => {
      const first = cells[0] || '';
      const second = cells[1] || '';
      const third = cells[2] || '';
      const foundDate = dateFromText(first, year);

      if (foundDate) {
        activeDate = foundDate;
        dates.add(activeDate);

        // В строке с датой первый номер пары находится во второй ячейке,
        // а первая подгруппа — в третьей. Четвёртая колонка (подгруппа 2)
        // намеренно не используется.
        const pairNumber = lessonNumberFromText(second);
        if (pairNumber) {
          const details = parseMarkdownCell(third);
          if (details.subject) {
            items.push({
              date: activeDate,
              lessonNumber: pairNumber,
              time: '',
              subject: details.subject,
              room: details.room,
              teacher: details.teacher,
              journalUrl: details.journalUrl,
              group: '',
              subgroup: 1
            });
          }
        }
        return;
      }

      // Строки продолжения дня: номер пары в первой ячейке,
      // первая подгруппа — во второй; третья ячейка относится ко второй подгруппе.
      const pairNumber = lessonNumberFromText(first);
      if (pairNumber && /^\s*\**\d{1,2}\**\s*$/.test(first)) {
        const details = parseMarkdownCell(second);
        if (details.subject) {
          const entry = {
            lessonNumber: pairNumber,
            subject: details.subject,
            room: details.room,
            teacher: details.teacher,
            journalUrl: details.journalUrl
          };
          if (activeDate) {
            items.push({
              date: activeDate,
              lessonNumber: pairNumber,
              time: '',
              subject: details.subject,
              room: details.room,
              teacher: details.teacher,
              journalUrl: details.journalUrl,
              group: '',
              subgroup: 1
            });
          } else {
            firstDayRows.push(entry);
          }
        }
        return;
      }

      // В некоторых копиях Markdown первая строка понедельника теряет
      // пустые ячейки с датой и номером пары. Запомним её как пару №1,
      // а дату выведем позже из первой явной даты (например, вторник 01.12).
      if (!activeDate && first && /\]\(https?:\/\//i.test(first)) {
        const details = parseMarkdownCell(first);
        if (details.subject) {
          firstDayRows.push({
            lessonNumber: 1,
            subject: details.subject,
            room: details.room,
            teacher: details.teacher,
            journalUrl: details.journalUrl
          });
        }
      }
    });

    if (firstDayRows.length && dates.size) {
      const firstDate = Array.from(dates).sort()[0];
      const mondayCandidate = addDays(parseDateKey(firstDate), -1);
      const inferredDate = dateKey(mondayCandidate);
      inferredDateValue = inferredDate;

      firstDayRows.forEach((entry) => {
        items.push({
          date: inferredDate,
          lessonNumber: entry.lessonNumber,
          time: '',
          subject: entry.subject,
          room: entry.room,
          teacher: entry.teacher,
          journalUrl: entry.journalUrl,
          group: '',
          subgroup: 1
        });
      });
      dates.add(inferredDate);
    }

    if (!items.length) return null;
    return {
      items: items,
      dates: Array.from(dates).sort(),
      inferredDates: inferredDateValue ? [inferredDateValue] : []
    };
  }

  function parsePlainSchedule(source) {
    const lines = String(source || '')
      .replace(/\\r/g, '')
      .split('\\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const splitCells = (line) => {
      // Буфер обмена браузера обычно отдаёт таблицу с табуляцией.
      // Также поддерживаем текст, скопированный как Markdown-таблица.
      if (line.includes('\\t')) return line.split('\\t').map((cell) => cell.trim());
      if (line.startsWith('|')) {
        const cells = splitMarkdownRow(line);
        return cells || [];
      }
      return line.split(/ {2,}/).map((cell) => cell.trim());
    };

    const normalizeHeader = (value) => String(value || '')
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/[.:№#]/g, ' ')
      .replace(/\\s+/g, ' ')
      .trim();

    const isDayHeader = (value) => /день|дата|число/.test(normalizeHeader(value));
    const isPairHeader = (value) => /пара|номер занятия|занятие|урок|^n$/.test(normalizeHeader(value));

    const isFirstSubgroupHeader = (value) => {
      const label = normalizeHeader(value);
      return /^(?:1|1 я|первая|i)$/.test(label) ||
        /^(?:1|1 я|первая)\\s*(?:подгрупп[аы]?|групп[аы]?)$/.test(label) ||
        /^(?:подгрупп[аы]?|групп[аы]?)\\s*(?:номер\\s*)?1$/.test(label) ||
        /^1\\s*(?:подгр|гр)$/.test(label);
    };

    const rows = lines.map(splitCells).filter((cells) => cells.length > 1);
    if (!rows.length) return null;

    let headerIndex = rows.findIndex((cells) =>
      cells.some(isDayHeader) && cells.some(isPairHeader)
    );

    const year = guessYear(source);
    let dayColumn = -1;
    let pairColumn = -1;
    let subgroupColumn = -1;
    let timeColumn = -1;
    let dataStart = 0;

    if (headerIndex >= 0) {
      const headers = rows[headerIndex].map(normalizeHeader);
      dayColumn = headers.findIndex(isDayHeader);
      pairColumn = headers.findIndex(isPairHeader);
      timeColumn = headers.findIndex((cell) => /время/.test(cell));

      // Некоторые сайты разбивают заголовок «Подгруппа 1 / 2» на две строки:
      // сначала слово «Подгруппа», затем отдельные ячейки «1» и «2».
      for (let r = headerIndex; r < Math.min(rows.length, headerIndex + 5); r += 1) {
        const column = rows[r].findIndex((cell, index) =>
          index > pairColumn && isFirstSubgroupHeader(cell)
        );
        if (column >= 0) {
          subgroupColumn = column;
          dataStart = r + 1;
          break;
        }
      }

      if (subgroupColumn < 0) {
        // В расписании колледжа после номера пары первым идёт столбец
        // первой подгруппы, следующим — второй. Второй мы не читаем.
        subgroupColumn = pairColumn + 1;
        dataStart = headerIndex + 1;
      }
    } else {
      // Если заголовки не попали в буфер обмена, определяем столбцы
      // по повторяющимся датам и номерам пар.
      const dateScores = Array(Math.max(...rows.map((row) => row.length))).fill(0);
      rows.forEach((row) => row.forEach((cell, column) => {
        if (dateFromText(cell, year)) dateScores[column] += 1;
      }));
      dayColumn = dateScores.reduce((best, score, column) =>
        score > (dateScores[best] || 0) ? column : best, -1
      );
      if (dayColumn < 0 || dateScores[dayColumn] < 1) return null;

      let bestPairScore = 0;
      for (let column = dayColumn + 1; column < dateScores.length; column += 1) {
        const score = rows.reduce((sum, row) =>
          sum + (lessonNumberFromText(row[column] || '') ? 1 : 0), 0
        );
        if (score > bestPairScore) {
          bestPairScore = score;
          pairColumn = column;
        }
      }
      if (pairColumn < 0 || bestPairScore < 1) return null;
      subgroupColumn = pairColumn + 1;
      dataStart = 0;
    }

    if (dayColumn < 0 || pairColumn < 0 || subgroupColumn < 0) return null;

    const items = [];
    const dates = new Set();
    let activeDate = '';

    for (let i = dataStart; i < rows.length; i += 1) {
      const cells = rows[i];
      const foundDate = dateFromText(cells[dayColumn] || '', year);
      if (foundDate) activeDate = foundDate;
      if (!activeDate) continue;

      const number = lessonNumberFromText(cells[pairColumn] || '');
      if (!number || number < 1 || number > 20) continue;

      // Для обычной скопированной таблицы читаем только первую колонку
      // после номера пары; данные второй подгруппы остаются нетронутыми.
      const rawDetails = cells[subgroupColumn] || '';
      const details = /\\[[^\\]]+\\]\\(https?:\\/\\//i.test(rawDetails)
        ? parseMarkdownCell(rawDetails)
        : parseCell(rawDetails);
      if (!details.subject) continue;

      items.push({
        date: activeDate,
        lessonNumber: number,
        time: timeColumn >= 0 ? cleanTime(cells[timeColumn] || '') : '',
        subject: details.subject,
        room: details.room,
        teacher: details.teacher,
        journalUrl: details.journalUrl,
        group: '',
        subgroup: 1
      });
      dates.add(activeDate);
    }

    return items.length
      ? { items, dates: Array.from(dates).sort(), inferredDates: [] }
      : null;
  }

  function parseSource(source) {
    const value = String(source || '').trim();
    if (!value) throw new Error('Сначала вставь таблицу или HTML-код страницы.');
    let parsed = null;

    if (/<table[\s>]/i.test(value)) {
      const doc = new DOMParser().parseFromString(value, 'text/html');
      parsed = findHtmlSchedule(doc);
    }
    if (!parsed) parsed = parseMarkdownSchedule(value);
    if (!parsed) parsed = parsePlainSchedule(value);

    if (!parsed || !parsed.items.length) {
      throw new Error('Не удалось распознать таблицу колледжа. Убедись, что открыта именно страница расписания группы. Если закладка была создана раньше, удали её и создай заново из приложения.');
    }

    parsed.items.sort((a, b) => a.date.localeCompare(b.date) || a.lessonNumber - b.lessonNumber);
    return parsed;
  }

  function renderPreview(parsed) {
    const preview = get('#collegeImportPreview');
    if (!preview) return;
    const rows = parsed.items.map((item) => {
      const date = parseDateKey(item.date);
      const shortDate = String(date.getDate()).padStart(2, '0') + '.' + String(date.getMonth() + 1).padStart(2, '0');
      const extra = [item.room ? 'ауд. ' + item.room : '', item.teacher].filter(Boolean).join(' · ');
      return '<div class="college-preview-row">' +
        '<span class="college-preview-date">' + escapeHtml(shortDate) + '</span>' +
        '<span class="college-preview-number">' + item.lessonNumber + '</span>' +
        '<span class="college-preview-subject">' + escapeHtml(item.subject) +
        (extra ? '<small class="college-preview-extra">' + escapeHtml(extra) + '</small>' : '') +
        '</span></div>';
    }).join('');

    const inferredNote = Array.isArray(parsed.inferredDates) && parsed.inferredDates.length
      ? '<div class="college-preview-note">Дата первого дня восстановлена автоматически: ' +
        parsed.inferredDates.map((key) => {
          const inferred = parseDateKey(key);
          return String(inferred.getDate()).padStart(2, '0') + '.' +
            String(inferred.getMonth() + 1).padStart(2, '0') + '.' + inferred.getFullYear();
        }).join(', ') + '</div>'
      : '';
    preview.innerHTML =
      '<div class="college-preview-head">Найдено: ' + parsed.items.length + ' пар · ' +
      parsed.dates.length + ' дней · подгруппа 1</div>' + inferredNote + rows;
    preview.hidden = false;
  }

  function previewSchedule() {
    try {
      const parsed = parseSource(get('#collegeScheduleInput')?.value || '');
      setPending(parsed);
      renderPreview(parsed);
      setMessage('Проверка пройдена. Найдено ' + parsed.items.length + ' пар. Проверь предметы, даты и преподавателей.', 'success');
    } catch (error) {
      setPending(null);
      const preview = get('#collegeImportPreview');
      if (preview) {
        preview.hidden = true;
        preview.innerHTML = '';
      }
      setMessage(error.message || 'Не удалось прочитать расписание.', 'error');
    }
  }

  function makeBookmarklet() {
    const appUrl = location.origin + location.pathname + location.search;
    const source = "(async()=>{try{" +
      "const parts=[];const seen=new Set();" +
      "const collect=(doc,depth)=>{if(!doc||depth>5||seen.has(doc))return;seen.add(doc);" +
      "const body=doc.body?doc.body.innerHTML:(doc.documentElement?doc.documentElement.outerHTML:'');" +
      "if(body)parts.push(body);" +
      "Array.from(doc.querySelectorAll('iframe,frame')).forEach(frame=>{try{if(frame.contentDocument)collect(frame.contentDocument,depth+1);}catch(_){}});};" +
      "collect(document,0);" +
      "if(!parts.length)throw new Error('Не удалось прочитать содержимое страницы колледжа.');" +
      "const html='<!doctype html><html><body>'+parts.join('\\n')+'</body></html>';" +
      "if(html.length>2097152)throw new Error('Страница больше 2 МБ.');" +
      "if(!window.CompressionStream)throw new Error('Браузер не поддерживает сжатие для закладки.');" +
      "const stream=new Blob([html]).stream().pipeThrough(new CompressionStream('gzip'));" +
      "const buffer=await new Response(stream).arrayBuffer();" +
      "const bytes=new Uint8Array(buffer);let binary='';" +
      "for(let i=0;i<bytes.length;i+=8192){binary+=String.fromCharCode(...bytes.subarray(i,i+8192));}" +
      "const packed=btoa(binary);" +
      "location.href=" + JSON.stringify(appUrl) + "+'#college-import-gzip='+encodeURIComponent(packed);" +
      "}catch(error){alert('CampusStreak: '+(error&&error.message?error.message:'Не удалось обработать страницу.'));}})()";
    return 'javascript:' + source;
  }

  async function copyBookmarklet() {
    const output = get('#collegeBookmarkletOutput');
    const code = makeBookmarklet();
    if (output) {
      output.value = code;
      output.hidden = false;
    }

    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        throw new Error('clipboard unavailable');
      }
      await navigator.clipboard.writeText(code);
      setMessage('Код закладки скопирован. Создай закладку в браузере и вставь код в её поле «Адрес». Затем открой страницу колледжа и нажми эту закладку.', 'success');
    } catch (error) {
      if (output) {
        output.focus();
        output.select();
      }
      setMessage('Не получилось скопировать автоматически. Код показан ниже: выдели его и скопируй вручную.', 'error');
    }
  }

  async function importBookmarkletPayload() {
    const params = new URLSearchParams(location.hash.replace(/^#/, ''));
    const packed = params.get('college-import-gzip');
    if (!packed) return;

    try {
      if (!window.DecompressionStream) {
        throw new Error('Браузер не поддерживает распаковку данных из закладки.');
      }
      const binary = atob(packed);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);

      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      const html = await new Response(stream).text();
      if (html.length > 2 * 1024 * 1024) throw new Error('Переданная страница больше 2 МБ.');

      const parsed = parseSource(html);
      setPending(parsed);
      renderPreview(parsed);
      setMessage(
        'Страница колледжа обработана. Найдено ' + parsed.items.length +
        ' пар первой подгруппы. Проверь даты и предметы, затем нажми «Сохранить расписание».',
        'success'
      );
    } catch (error) {
      setPending(null);
      setMessage(
        (error && error.message ? error.message : 'Не удалось обработать страницу колледжа.') +
        ' Можно вставить скопированную таблицу в поле ниже.',
        'error'
      );
    } finally {
      history.replaceState(null, '', location.pathname + location.search);
    }
  }

  function applySchedule() {
    if (!pendingCollegeImport || !pendingCollegeImport.items.length) return;
    const parsed = pendingCollegeImport;
    const confirmed = window.confirm(
      'Обновить будущие занятия первой подгруппы? Найдено ' + parsed.items.length +
      ' пар на ' + parsed.dates.length + ' дней.\n\n' +
      'Прошедшие даты не изменятся. Отмеченные занятия за сегодня сохранятся вместе с заметками. ' +
      'Профиль, домашние задания и достижения не изменятся.'
    );
    if (!confirmed) return;

    const today = todayKey();
    let updatedDays = 0;
    let skippedPastDays = 0;

    parsed.dates.forEach((date) => {
      // История за вчера и более ранние даты полностью защищена от перезаписи.
      if (date < today) {
        skippedPastDays += 1;
        return;
      }

      const existing = Array.isArray(days[date]) ? days[date] : [];
      const importedBefore = existing.filter((entry) => entry.collegeScheduleId);
      const oldByNumber = new Map(
        importedBefore.map((entry) => [Number(entry.lessonNumber), entry])
      );
      const otherEntries = existing.filter((entry) => !entry.collegeScheduleId);

      // Отмеченные пары текущего дня считаются историей и остаются без изменений.
      const protectedToday = date === today
        ? importedBefore.filter((entry) => entry.attended !== null)
        : [];

      const incoming = parsed.items
        .filter((item) => item.date === date)
        .map((item) => {
          const previous = oldByNumber.get(item.lessonNumber);
          if (date === today && previous && previous.attended !== null) {
            return previous;
          }

          return {
            id: previous ? previous.id : 'college_' + date.replace(/-/g, '') + '_' + item.lessonNumber,
            scheduleId: null,
            collegeScheduleId: date + '_' + item.lessonNumber + '_1',
            lessonNumber: item.lessonNumber,
            title: item.subject,
            time: item.time || '',
            room: item.room || '',
            teacher: item.teacher || '',
            group: item.group || '',
            subgroup: 1,
            journalUrl: item.journalUrl || '',
            attended: previous ? previous.attended : null,
            markedAt: previous ? previous.markedAt : null,
            note: previous ? previous.note : '',
            custom: false
          };
        });

      const merged = otherEntries.concat(protectedToday, incoming);
      const unique = Array.from(new Map(merged.map((entry) => [entry.id, entry])).values());
      const next = unique.sort(compareLessons);

      if (next.length) days[date] = next;
      else delete days[date];

      updatedDays += 1;
    });

    saveDays();
    setPending(null);
    const button = get('[data-apply-college-schedule]');
    if (button) button.disabled = true;
    if (typeof renderAll === 'function') renderAll();

    setMessage(
      'Обновление завершено. Обработано дней: ' + updatedDays +
      '. Прошедшие даты пропущены: ' + skippedPastDays +
      '. Отметки и заметки сохранены.',
      'success'
    );
  }

  const baseRenderSchedule = renderSchedule;
  renderSchedule = function() {
    const keys = currentWeekKeys();
    const hasImported = keys.some((key) =>
      (Array.isArray(days[key]) ? days[key] : []).some((entry) => entry.collegeScheduleId)
    );
    if (!hasImported) {
      baseRenderSchedule();
      return;
    }

    const grid = get('#weekGrid');
    const summary = get('#scheduleSummary');
    if (!grid) return;

    const total = keys.reduce((sum, key) =>
      sum + (Array.isArray(days[key]) ? days[key].filter((entry) => entry.collegeScheduleId).length : 0), 0
    );
    if (summary) summary.textContent = total + ' пар · расписание колледжа · подгруппа 1';

    const monday = startOfCurrentWeek();
    const now = todayKey();
    grid.innerHTML = WEEKDAYS_FULL.map((dayName, dayIndex) => {
      const date = addDays(monday, dayIndex);
      const key = dateKey(date);
      const lessons = (Array.isArray(days[key]) ? days[key] : [])
        .filter((entry) => entry.collegeScheduleId)
        .sort((a, b) => Number(a.lessonNumber || 0) - Number(b.lessonNumber || 0));

      const lessonMarkup = lessons.length ? lessons.map((lesson) =>
        '<article class="week-item is-college-item">' +
          '<time class="week-item-time"><svg class="icon"><use href="#i-clock"></use></svg>' +
          '<span class="week-item-number">' + (lesson.lessonNumber ? 'Пара ' + lesson.lessonNumber : 'Занятие') + '</span>' +
          (lesson.time ? ' · ' + escapeHtml(lesson.time) : '') + '</time>' +
          '<h4>' + escapeHtml(lesson.title) + '</h4>' +
          (lesson.room ? '<p class="week-item-room"><svg class="icon"><use href="#i-pin"></use></svg>ауд. ' + escapeHtml(lesson.room) + '</p>' : '') +
          (lesson.teacher ? '<p class="week-item-teacher">' + escapeHtml(lesson.teacher) + '</p>' : '') +
        '</article>'
      ).join('') : '<p class="week-empty">Свободно</p>';

      return '<section class="week-day' + (key === now ? ' is-today' : '') + '" aria-label="' + escapeHtml(dayName) + '">' +
        '<header class="week-day-head" title="' + escapeHtml(dayName + ', ' + date.getDate() + ' ' + MONTHS_GENITIVE[date.getMonth()]) + '">' +
          '<span class="week-day-name">' + WEEKDAYS_SHORT[dayIndex] + '</span>' +
          '<span class="week-day-date">' + date.getDate() + '</span>' +
        '</header>' +
        '<div class="week-day-lessons">' + lessonMarkup + '</div>' +
        '<button class="week-add" type="button" data-open-schedule data-day="' + dayIndex + '">' +
          '<svg class="icon"><use href="#i-plus"></use></svg>Добавить вручную' +
        '</button>' +
      '</section>';
    }).join('');
  };

  const baseRenderToday = renderToday;
  renderToday = function() {
    baseRenderToday();
    const entries = Array.isArray(days[todayKey()]) ? days[todayKey()] : [];
    const byId = new Map(entries.map((entry) => [entry.id, entry]));

    all('#todayList [data-lesson-id]').forEach((card) => {
      const entry = byId.get(card.dataset.lessonId);
      if (!entry || !entry.collegeScheduleId) return;

      card.querySelector('[data-delete-oneoff]')?.remove();
      const leftStrong = card.querySelector('.lesson-time strong');
      const leftCaption = card.querySelector('.lesson-time span');
      if (leftStrong && !entry.time && entry.lessonNumber) leftStrong.textContent = '№ ' + entry.lessonNumber;
      if (leftCaption) leftCaption.textContent = 'по расписанию';

      if (entry.teacher && !card.querySelector('.college-teacher-line')) {
        const meta = card.querySelector('.lesson-meta');
        if (meta) {
          const teacher = document.createElement('span');
          teacher.className = 'meta-item college-teacher-line';
          teacher.textContent = entry.teacher;
          meta.appendChild(teacher);
        }
      }
    });
  };

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('[data-bookmarklet-drag]')) {
      event.preventDefault();
      setMessage('Не нажимай эту ссылку здесь. Перетащи её мышкой на панель закладок. В Chrome панель можно показать сочетанием Ctrl + Shift + B.', 'success');
      return;
    }
    if (target.closest('[data-copy-college-bookmarklet]')) {
      copyBookmarklet();
      return;
    }
    if (target.closest('[data-preview-college-schedule]')) {
      previewSchedule();
      return;
    }
    if (target.closest('[data-apply-college-schedule]')) {
      applySchedule();
    }
  });

  document.addEventListener('input', (event) => {
    if (event.target && event.target.id === 'collegeScheduleInput') {
      setPending(null);
      const preview = get('#collegeImportPreview');
      if (preview) preview.hidden = true;
      setMessage('Таблица изменена. Нажми «Проверить расписание» ещё раз.');
    }
  });

  // script.js загружается раньше этого файла и успевает выполнить init().
  // Повторно отрисовываем экран уже с поддержкой импортированных дат.
  function configureBookmarkletLink() {
    const link = get('#collegeBookmarkletLink');
    if (link) link.href = makeBookmarklet();
  }

  const bootCollegeImporter = async () => {
    configureBookmarkletLink();
    if (typeof renderAll === 'function') renderAll();
    await importBookmarkletPayload();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootCollegeImporter, { once: true });
  } else {
    bootCollegeImporter();
  }
})();