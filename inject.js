(function() {
  const body = document.querySelector('.m-portlet .m-portlet__body');
  if (!body || document.getElementById('flexrizz-transcript')) return;
  const portlet = body.closest('.m-portlet');

  const allCourses = {
    "CL1002": { name: "PF Lab", grading: "Absolute", credits: 1 },
    "CS1002": { name: "PF", grading: "Absolute", credits: 3 },
    "CL1000": { name: "IICT", grading: "Absolute", credits: 1 },
    "NS1001": { name: "Applied Physics", grading: "Relative", credits: 3 },
    "MT1003": { name: "Calculus", grading: "Relative", credits: 3 },
    "SS1012": { name: "Functional English", grading: "Relative", credits: 2 },
    "SL1012": { name: "Functional English Lab", grading: "Relative", credits: 1 },
    "SS1013": { name: "ICP", grading: "Relative", credits: 2 },

    "CL1004": { name: "OOP Lab", grading: "Absolute", credits: 1 },
    "CS1004": { name: "OOP", grading: "Absolute", credits: 3 },
    "EE1005": { name: "DLD", grading: "Absolute", credits: 3 },
    "EL1005": { name: "DLD Lab", grading: "Absolute", credits: 1 },
    "MT1008": { name: "Multivariable Calculus", grading: "Relative", credits: 3 },
    "SS2043": { name: "Civics", grading: "Relative", credits: 2 },
    "SS1007": { name: "Islamic Studies", grading: "Relative", credits: 2 },
    "SS1014": { name: "Expo", grading: "Relative", credits: 2 },
    "SL1014": { name: "Expo Lab", grading: "Relative", credits: 1 },
    "CS2001": { name: "Data Structures", grading: "Absolute", credits: 3 },
    "CL2001": { name: "Data Structures Lab", grading: "Absolute", credits: 1 },
    "MT1004": { name: "Linear Algebra", grading: "Relative", credits: 3 },
    "MG1009": { name: "Fundamentals of Mgmt (Elective)", grading: "Relative", credits: 2 },
    "CS1005": { name: "Discrete Structures", grading: "Absolute", credits: 3 },
    "CS3005": { name: "Theory of Automata", grading: "Absolute", credits: 3 },
    "EE2003": { name: "COAL", grading: "Absolute", credits: 3 },
    "EL2003": { name: "COAL Lab", grading: "Absolute", credits: 1 },
    "SS2050": { name: "Organizational Behavior (Elective)", grading: "Relative", credits: 2 },
    "MG2002": { name: "Engineering Economics (Elective)", grading: "Relative", credits: 2 },
    "DS2001": { name: "Introduction to Data Science", grading: "Absolute", credits: 3 },
    "DL2001": { name: "Introduction to Data Science Lab", grading: "Absolute", credits: 1 },
    "MT2005": { name: "Probability and Statistics", grading: "Relative", credits: 3 },
    "SS2044": { name: "International Relations", grading: "Relative", credits: 2 },
    "AI2002": { name: "AI", grading: "Absolute", credits: 3 },
    "AL2002": { name: "AI Lab", grading: "Absolute", credits: 1 },
    "CL2005": { name: "DB Lab", grading: "Absolute", credits: 1 },
    "CL2006": { name: "OS Lab", grading: "Absolute", credits: 1 },
    "CS2005": { name: "DB", grading: "Absolute", credits: 3 },
    "CS2006": { name: "OS", grading: "Absolute", credits: 3 },
    "CS3004": { name: "SDA", grading: "Relative", credits: 3 },
    "SS1015": { name: "Pakistan Studies", grading: "Absolute", credits: 3 },
    "CL3001": { name: "CN Lab", grading: "Relative", credits: 1 },
    "CS2009": { name: "DAA", grading: "Absolute", credits: 3 },
    "CS3001": { name: "Computer Networks", grading: "Absolute", credits: 3 },
    "CS3014": { name: "AHCI", grading: "Absolute", credits: 3 },
    "EE3009": { name: "Computer Architecture", grading: "Absolute", credits: 3 },
    "SS2012": { name: "TBW", grading: "Relative", credits: 3 },
  };

  const root = document.createElement('section');
  root.id = 'flexrizz-transcript';
  root.setAttribute('aria-labelledby', 'fr-title');
  root.innerHTML = `
    <div class="fr-sheet">
      <header class="fr-heading"><strong>FlexRizz</strong><h2 id="fr-title">Semester transcript</h2></header>
      <div class="fr-controls">
        <button type="button" id="show-transcript-button" aria-controls="fr-results" aria-expanded="true">Hide Transcript</button>
        <button type="button" id="toggle-rounding-button" aria-pressed="true">Rounding: ON</button>
        <button type="button" id="custom-grades-button" class="fr-primary">Custom Grades</button>
      </div>
      <div id="fr-results">
        <div class="fr-scroll"><table aria-labelledby="fr-title">
          <thead><tr><th scope="col">Course name</th><th scope="col">Class average</th>
            <th scope="col">Total marks</th><th scope="col">Obtained marks</th><th scope="col">Grade</th></tr></thead>
          <tbody></tbody>
        </table></div>
        <footer>Semester GPA <output></output></footer>
      </div>
    </div>`;
  body.before(root);

  const results = root.querySelector('#fr-results');
  const rows = results.querySelector('tbody');
  const gpa = results.querySelector('output');
  const toggle = root.querySelector('#show-transcript-button');
  const rounding = root.querySelector('#toggle-rounding-button');
  const custom = root.querySelector('#custom-grades-button');
  let roundUp = true;
  let overrides = {};
  let courses = [];

  function readNumber(element, selector) {
    return parseFloat(element.querySelector(selector)?.textContent);
  }

  function readCourses() {
    const codes = new Set(Array.from(portlet.querySelectorAll('.m-portlet__head-tools .nav-link[href^="#"]'),
      link => link.hash.slice(1)));
    courses = [];
    for (const code of codes) {
      const pane = document.getElementById(code);
      if (!pane || !Object.hasOwn(allCourses, code)) continue;
      let total = 0;
      let obtained = 0;
      let average = 0;
      for (const table of pane.querySelectorAll('.sum_table')) {
        const totals = table.querySelector('[class*="totalColumn_"]');
        if (!totals) continue;
        const groupWeight = readNumber(totals, '.totalColweightage');
        const groupScore = readNumber(totals, '.totalColObtMarks');
        if (!Number.isFinite(groupWeight) || !Number.isFinite(groupScore)) continue;
        total += groupWeight;
        obtained += groupScore;

        let rowWeights = 0;
        let weightedAverage = 0;
        for (const row of table.querySelectorAll('.calculationrow')) {
          const weight = readNumber(row, '.weightage');
          const mean = readNumber(row, '.AverageMarks');
          const max = readNumber(row, '.GrandTotal');
          if (!(weight > 0 && max > 0 && Number.isFinite(mean))) continue;
          rowWeights += weight;
          weightedAverage += mean / max * weight;
        }
        if (rowWeights) average += weightedAverage / rowWeights * groupWeight;
      }
      courses.push({ ...allCourses[code], code, total, obtained, average });
    }
  }

  function render() {
    let credits = 0;
    let points = 0;
    rows.innerHTML = courses.map(course => {
      const score = roundUp ? Math.ceil(course.obtained) : course.obtained;
      const percent = course.total ? score / course.total * 100 : 0;
      const mean = course.total ? course.average / course.total * 100 : 0;
      const grade = overrides[course.code] || (course.grading === 'Absolute'
        ? window.gradeUtils.calculateAbsoluteGrade(percent)
        : window.gradeUtils.getGrade(Math.round(mean), Math.round(percent))[0]);
      credits += course.credits;
      points += window.gradeUtils.getGradePoints(grade) * course.credits;
      return `<tr><th scope="row">${course.name}</th><td>${course.average.toFixed(2)}</td>
        <td>${Number(course.total.toFixed(2))}</td><td>${score.toFixed(2)}</td><td>${grade}</td></tr>`;
    }).join('') || '<tr><td class="fr-empty" colspan="5">No registered courses found.</td></tr>';
    gpa.textContent = credits ? (points / credits).toFixed(2) : '—';
  }

  function refresh() {
    readCourses();
    render();
  }

  toggle.addEventListener('click', () => {
    results.hidden = !results.hidden;
    toggle.textContent = results.hidden ? 'Show Transcript' : 'Hide Transcript';
    toggle.setAttribute('aria-expanded', String(!results.hidden));
    if (!results.hidden) refresh();
  });

  rounding.addEventListener('click', () => {
    roundUp = !roundUp;
    rounding.textContent = `Rounding: ${roundUp ? 'ON' : 'OFF'}`;
    rounding.setAttribute('aria-pressed', String(roundUp));
    render();
  });

  custom.addEventListener('click', () => {
    if (Object.keys(overrides).length) {
      overrides = {};
      custom.textContent = 'Custom Grades';
      render();
      return;
    }

    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-labelledby', 'fr-dialog-title');
    dialog.innerHTML = `<form>
      <h3 id="fr-dialog-title">Custom Grades</h3>
      <p>Leave a course blank to use its calculated grade.</p>
      <div class="fr-inputs">${courses.map(course => `
        <label>${course.name} (${course.code})
          <input name="${course.code}" placeholder="Auto" maxlength="2" autocomplete="off">
        </label>`).join('')}</div>
      <div class="fr-actions"><button type="button">Cancel</button>
        <button class="fr-primary" type="submit">Apply</button></div></form>`;
    root.appendChild(dialog);
    const form = dialog.querySelector('form');
    form.addEventListener('input', event => event.target.setCustomValidity(''));
    form.addEventListener('submit', event => {
      event.preventDefault();
      const grades = {};
      for (const input of form.querySelectorAll('input')) {
        const grade = input.value.trim().toUpperCase();
        if (!grade) continue;
        if (!/^(A[+-]?|B[+-]?|C[+-]?|D\+?|F)$/.test(grade)) {
          input.setCustomValidity('Enter a grade from A+ to F, or leave blank for Auto.');
          input.reportValidity();
          return;
        }
        grades[input.name] = grade;
      }
      overrides = grades;
      custom.textContent = Object.keys(grades).length ? 'Reset Grades' : 'Custom Grades';
      render();
      dialog.close();
    });
    dialog.querySelector('button[type="button"]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      dialog.remove();
      custom.focus();
    }, { once: true });
    dialog.showModal();
  });

  refresh();
  // Some semesters populate marks after the portal has rendered its course tabs.
  new MutationObserver(() => {
    if (!results.hidden) refresh();
  }).observe(body, { childList: true, characterData: true, subtree: true });
})();
