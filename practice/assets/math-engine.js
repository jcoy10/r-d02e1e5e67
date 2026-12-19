/* Fresh-number step-by-step math generator for Jan 4–15 Monarch skills.
   Every time an item appears (including retries and look-alikes), it generates fresh numbers
   and builds a full worked layout that fills in step by step with the current step highlighted. */
(function (global) {
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function pick(arr) {
    return arr[randInt(0, arr.length - 1)];
  }
  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { const t = b; b = a % b; a = t; }
    return a || 1;
  }
  function norm(s) {
    return String(s == null ? "" : s)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "")
      .replace(/,/g, "")
      .replace(/\$/g, "");
  }

  function checkStepAnswer(userInput, stepObj) {
    const u = norm(userInput);
    if (!u) return false;
    const accepted = [stepObj.answer].concat(stepObj.accept || []).map(norm);
    if (accepted.includes(u)) return true;
    // Numeric tolerance for decimal inputs
    const un = Number(u);
    const an = Number(norm(stepObj.answer));
    if (!Number.isNaN(un) && !Number.isNaN(an) && Math.abs(un - an) < 1e-6) return true;
    return false;
  }

  /* Fresh-number generators keyed by skill substring */
  const GENERATORS = [
    // Isaiah: Terminating decimal -> fraction in lowest terms (Dec 18 missed skill!)
    {
      match: /terminating decimal|fraction in lowest terms|mixed number in lowest terms/i,
      build(item) {
        const isMixed = /mixed/i.test(item.skill || "");
        const whole = isMixed ? randInt(1, 4) : 0;
        const pool = [
          { num: 125, den: 1000, dec: "0.125" },
          { num: 375, den: 1000, dec: "0.375" },
          { num: 625, den: 1000, dec: "0.625" },
          { num: 875, den: 1000, dec: "0.875" },
          { num: 25, den: 100, dec: "0.25" },
          { num: 75, den: 100, dec: "0.75" },
          { num: 45, den: 100, dec: "0.45" },
          { num: 35, den: 100, dec: "0.35" },
          { num: 16, den: 100, dec: "0.16" },
          { num: 64, den: 100, dec: "0.64" }
        ];
        const p = pick(pool);
        const g = gcd(p.num, p.den);
        const rNum = p.num / g;
        const rDen = p.den / g;
        const decDisplay = whole ? (whole + p.dec.slice(1)) : p.dec;
        const finalAns = whole ? (whole + " " + rNum + "/" + rDen) : (rNum + "/" + rDen);
        return {
          fresh: true,
          subject: "Mathematics",
          skill: item.skill,
          prompt: "Write " + decDisplay + " as a " + (whole ? "mixed number" : "fraction") + " in lowest terms.",
          displayProblem: decDisplay + "  =  ?",
          steps: [
            {
              step: "Write the decimal part over its place value",
              detail: whole ? ("Keep whole number " + whole + " aside; write ." + p.dec.slice(2) + " as a fraction.") : ("Read the last place value of " + decDisplay + "."),
              answer: p.num + "/" + p.den,
              hint: p.den === 1000 ? "Three decimal places means thousandths (over 1000)." : "Two decimal places means hundredths (over 100).",
              reasonIfShown: p.dec + " has " + (p.den === 1000 ? "3" : "2") + " decimal places, so it equals " + p.num + "/" + p.den + "."
            },
            {
              step: "Find the greatest common factor (GCF) of " + p.num + " and " + p.den,
              detail: "Divide both numerator and denominator by the same largest factor.",
              answer: String(g),
              hint: p.den === 1000 ? "Try dividing by 125 (since 1000 ÷ 125 = 8)." : "Try common factors like 5, 25, or 4.",
              reasonIfShown: "The GCF of " + p.num + " and " + p.den + " is " + g + ".",
              basicFact: { prompt: p.den + " ÷ " + g, expected: String(rDen) }
            },
            {
              step: "Reduce to lowest terms",
              detail: "Divide " + p.num + " ÷ " + g + " and " + p.den + " ÷ " + g + (whole ? (", then attach whole number " + whole) : "") + ".",
              answer: finalAns,
              accept: whole ? [whole + " " + rNum + "/" + rDen, whole + rNum + "/" + rDen] : [rNum + "/" + rDen],
              hint: p.num + " ÷ " + g + " = " + rNum + " and " + p.den + " ÷ " + g + " = " + rDen + ".",
              reasonIfShown: "Dividing top and bottom by " + g + " gives " + finalAns + "."
            }
          ]
        };
      }
    },

    // Isaiah: Fraction -> decimal (terminating / mixed)
    {
      match: /fraction → decimal|mixed number → decimal/i,
      build(item) {
        const pool = [
          { n: 3, d: 8, dec: "0.375", q1: 3, r1: 6 },
          { n: 5, d: 8, dec: "0.625", q1: 6, r1: 2 },
          { n: 7, d: 8, dec: "0.875", q1: 8, r1: 6 },
          { n: 3, d: 4, dec: "0.75", q1: 7, r1: 2 },
          { n: 4, d: 5, dec: "0.8", q1: 8, r1: 0 },
          { n: 7, d: 20, dec: "0.35", q1: 3, r1: 10 }
        ];
        const p = pick(pool);
        const whole = /mixed/i.test(item.skill || "") ? randInt(1, 5) : 0;
        const fracStr = whole ? (whole + " " + p.n + "/" + p.d) : (p.n + "/" + p.d);
        const finalDec = whole ? (whole + p.dec.slice(1)) : p.dec;
        return {
          fresh: true,
          subject: "Mathematics",
          skill: item.skill,
          prompt: "Convert " + fracStr + " to a decimal by dividing numerator ÷ denominator.",
          displayProblem: fracStr + "  →  decimal",
          steps: [
            {
              step: "Set up division ('top dog in the dog house')",
              detail: "Which number goes INSIDE the division box as the dividend?",
              answer: String(p.n),
              hint: "The numerator (top number) goes inside the box.",
              reasonIfShown: "The numerator " + p.n + " is the dividend and goes inside the division box."
            },
            {
              step: "Find the tenths digit: " + (p.n * 10) + " ÷ " + p.d,
              detail: "Add a decimal point and zero: divide " + (p.n * 10) + " by " + p.d + ".",
              answer: String(p.q1),
              hint: "How many whole times does " + p.d + " go into " + (p.n * 10) + "?",
              reasonIfShown: p.d + " × " + p.q1 + " = " + (p.d * p.q1) + ", leaving remainder " + p.r1 + ".",
              basicFact: { prompt: p.d + " × " + p.q1, expected: String(p.d * p.q1) }
            },
            {
              step: "Write the complete decimal",
              detail: whole ? ("Finish dividing the fraction part and keep the whole number " + whole + ".") : "Finish the division to get the final decimal.",
              answer: finalDec,
              accept: [finalDec, finalDec.replace(/^0/, "")],
              hint: p.n + " ÷ " + p.d + " = " + p.dec + ".",
              reasonIfShown: fracStr + " equals " + finalDec + "."
            }
          ]
        };
      }
    },

    // Isaiah: Discount and sale price
    {
      match: /discount and sale price/i,
      build(item) {
        const price = pick([20, 40, 50, 60, 80, 120]);
        const pct = pick([10, 20, 25, 30]);
        const disc = (price * pct) / 100;
        const sale = price - disc;
        return {
          fresh: true,
          subject: "Mathematics",
          skill: item.skill,
          prompt: "An item costs $" + price + " and is " + pct + "% off. Find the sale price.",
          displayProblem: "$" + price + "  with  " + pct + "% off",
          steps: [
            {
              step: "Write " + pct + "% as a decimal",
              detail: "Move the decimal point two places left.",
              answer: String(pct / 100),
              accept: ["." + pct, "0." + pct, String(pct / 100)],
              hint: pct + "% = " + pct + "/100.",
              reasonIfShown: pct + "% as a decimal is " + (pct / 100) + "."
            },
            {
              step: "Find the discount amount ($" + price + " × " + (pct / 100) + ")",
              detail: "Multiply the original price by the decimal rate.",
              answer: String(disc),
              accept: ["$" + disc, disc + ".00", "$" + disc + ".00"],
              hint: "Compute " + price + " × " + (pct / 100) + ".",
              reasonIfShown: "$" + price + " × " + (pct / 100) + " = $" + disc + " off."
            },
            {
              step: "Subtract the discount from $" + price,
              detail: "$" + price + " − $" + disc + " = ?",
              answer: String(sale),
              accept: ["$" + sale, sale + ".00", "$" + sale + ".00"],
              hint: "Sale price = original price − discount.",
              reasonIfShown: "$" + price + " − $" + disc + " = $" + sale + "."
            }
          ]
        };
      }
    },

    // Jordyn: Slope from two points / rise over run
    {
      match: /slope from two points|slope from a graph|slope as a grade/i,
      build(item) {
        const x1 = randInt(1, 4);
        const y1 = randInt(1, 5);
        const dx = pick([2, 3, 4]);
        const m = pick([2, 3, -2, -3, 1]);
        const x2 = x1 + dx;
        const y2 = y1 + m * dx;
        const dy = y2 - y1;
        return {
          fresh: true,
          subject: "Mathematics",
          skill: item.skill,
          prompt: "Find the slope of the line passing through (" + x1 + ", " + y1 + ") and (" + x2 + ", " + y2 + ").",
          displayProblem: "m = (y₂ − y₁) / (x₂ − x₁)   for  (" + x1 + ", " + y1 + ")  &  (" + x2 + ", " + y2 + ")",
          steps: [
            {
              step: "Find the rise (y₂ − y₁)",
              detail: "Compute " + y2 + " − " + y1 + ".",
              answer: String(dy),
              hint: "Subtract the first y-value from the second y-value.",
              reasonIfShown: y2 + " − " + y1 + " = " + dy + "."
            },
            {
              step: "Find the run (x₂ − x₁)",
              detail: "Compute " + x2 + " − " + x1 + ".",
              answer: String(dx),
              hint: "Subtract the first x-value from the second x-value in the same order.",
              reasonIfShown: x2 + " − " + x1 + " = " + dx + "."
            },
            {
              step: "Divide rise ÷ run to get slope m",
              detail: "Compute " + dy + " ÷ " + dx + ".",
              answer: String(m),
              hint: "Simplify " + dy + "/" + dx + ".",
              reasonIfShown: dy + " ÷ " + dx + " = " + m + ", so the slope is " + m + ".",
              basicFact: { prompt: Math.abs(dy) + " ÷ " + dx, expected: String(Math.abs(m)) }
            }
          ]
        };
      }
    },

    // Jordyn: Slope-intercept form
    {
      match: /slope-intercept|identify slope|convert to slope/i,
      build(item) {
        const a = pick([2, 3, 4]);
        const b = pick([1, 2]);
        const c = pick([6, 8, 10, 12]);
        const m = -a / b;
        const yInt = c / b;
        return {
          fresh: true,
          subject: "Mathematics",
          skill: item.skill,
          prompt: "Rewrite " + a + "x + " + (b === 1 ? "" : b) + "y = " + c + " in slope-intercept form (y = mx + b) and identify m and b.",
          displayProblem: a + "x + " + (b === 1 ? "" : b) + "y = " + c + "   →   y = mx + b",
          steps: [
            {
              step: "Subtract " + a + "x from both sides",
              detail: (b === 1 ? "y" : b + "y") + " = ?" ,
              answer: "-" + a + "x+" + c,
              accept: ["-" + a + "x + " + c, c + "-" + a + "x"],
              hint: "Move the x-term to the right side by subtracting " + a + "x.",
              reasonIfShown: "Subtracting " + a + "x gives " + (b === 1 ? "y" : b + "y") + " = -" + a + "x + " + c + "."
            },
            {
              step: "State the slope m",
              detail: b === 1 ? "Read the coefficient of x." : ("Divide -" + a + " by " + b + "."),
              answer: Number.isInteger(m) ? String(m) : ("-" + a + "/" + b),
              hint: "In y = mx + b, m is the number multiplying x.",
              reasonIfShown: "The slope m is " + (Number.isInteger(m) ? m : ("-" + a + "/" + b)) + "."
            },
            {
              step: "State the y-intercept b",
              detail: b === 1 ? "Read the constant term." : ("Divide " + c + " by " + b + "."),
              answer: String(yInt),
              hint: "In y = mx + b, b is the constant term.",
              reasonIfShown: "The y-intercept b is " + yInt + "."
            }
          ]
        };
      }
    },

    // Silas: Dividing decimals by whole numbers / money / powers of ten
    {
      match: /decimal ÷ whole|zero in the quotient|leading zero|split a cost|unit price|divide a decimal|divide whole number/i,
      build(item) {
        if (/powers of ten|divide a decimal by 100|ending in zero/i.test(item.skill || "")) {
          const n = pick([45, 72, 84, 36, 95]);
          const ans = (n / 100).toFixed(2);
          return {
            fresh: true,
            subject: "Mathematics",
            skill: item.skill,
            prompt: "Divide " + n + " ÷ 100 using the powers-of-ten decimal rule.",
            displayProblem: n + " ÷ 100 = ?",
            steps: [
              {
                step: "Count the zeros in 100 and choose the direction",
                detail: "Dividing by 100 moves the decimal point how many places to the LEFT?",
                answer: "2",
                accept: ["2left", "2placesleft"],
                hint: "100 has 2 zeros, and dividing makes the number smaller (move left).",
                reasonIfShown: "100 has 2 zeros, so move the decimal point 2 places to the left."
              },
              {
                step: "Write the quotient",
                detail: "Move the decimal point in " + n + ".0 two places left.",
                answer: ans,
                accept: [ans, ans.replace(/^0/, "")],
                hint: "Start after the " + (n % 10) + " and hop left 2 digits.",
                reasonIfShown: n + " ÷ 100 = " + ans + "."
              }
            ]
          };
        }
        const divisor = pick([3, 4, 5, 6]);
        const qWhole = randInt(2, 6);
        const qTenth = randInt(1, 8);
        const quotient = Number((qWhole + qTenth / 10).toFixed(1));
        const dividend = Number((quotient * divisor).toFixed(1));
        return {
          fresh: true,
          subject: "Mathematics",
          skill: item.skill,
          prompt: "Divide " + dividend.toFixed(1) + " ÷ " + divisor + " step by step.",
          displayProblem: dividend.toFixed(1) + " ÷ " + divisor + " = ?",
          steps: [
            {
              step: "Place the decimal point in the quotient",
              detail: "Where does the decimal point go in the answer?",
              answer: "straight up",
              accept: ["up", "above", "straightabove", "directlyabove"],
              hint: "Line it up directly above the decimal point in the dividend.",
              reasonIfShown: "Always bring the decimal point straight up into the quotient first."
            },
            {
              step: "Divide the whole-number part (" + Math.floor(dividend) + " ÷ " + divisor + ")",
              detail: "How many whole times does " + divisor + " go into " + Math.floor(dividend) + "?",
              answer: String(qWhole),
              hint: divisor + " × " + qWhole + " = " + (divisor * qWhole) + ".",
              reasonIfShown: divisor + " goes into " + Math.floor(dividend) + " exactly " + qWhole + " times.",
              basicFact: { prompt: divisor + " × " + qWhole, expected: String(divisor * qWhole) }
            },
            {
              step: "Finish the tenths place to get the full quotient",
              detail: "Bring down the tenths digit and divide by " + divisor + ".",
              answer: quotient.toFixed(1),
              hint: "The tenths digit is " + qTenth + ".",
              reasonIfShown: dividend.toFixed(1) + " ÷ " + divisor + " = " + quotient.toFixed(1) + "."
            }
          ]
        };
      }
    },

    // Madison: Multi-digit addition/subtraction & rounding/estimating
    {
      match: /addition with carrying|subtraction with borrowing|subtraction across zeros|round to nearest|estimate a sum|estimate a difference|compare numbers/i,
      build(item) {
        if (/round|estimate/i.test(item.skill || "")) {
          const a = randInt(2, 6) * 1000 + randInt(150, 850);
          const b = randInt(1, 3) * 1000 + randInt(150, 850);
          const ra = Math.round(a / 1000) * 1000;
          const rb = Math.round(b / 1000) * 1000;
          const isDiff = /difference/i.test(item.skill || "");
          const est = isDiff ? (ra - rb) : (ra + rb);
          return {
            fresh: true,
            subject: "Mathematics",
            skill: item.skill,
            prompt: "Estimate " + a.toLocaleString() + (isDiff ? " − " : " + ") + b.toLocaleString() + " by rounding each number to the nearest thousand.",
            displayProblem: a.toLocaleString() + (isDiff ? " − " : " + ") + b.toLocaleString() + "  ≈  ?",
            steps: [
              {
                step: "Round " + a.toLocaleString() + " to the nearest thousand",
                detail: "Look at the hundreds digit (" + Math.floor((a % 1000) / 100) + "). 5 or more rounds up.",
                answer: String(ra),
                hint: "Is the hundreds digit 5 or higher?",
                reasonIfShown: a.toLocaleString() + " rounds to " + ra.toLocaleString() + "."
              },
              {
                step: "Round " + b.toLocaleString() + " to the nearest thousand",
                detail: "Look at the hundreds digit (" + Math.floor((b % 1000) / 100) + ").",
                answer: String(rb),
                hint: "Round to the nearest thousand.",
                reasonIfShown: b.toLocaleString() + " rounds to " + rb.toLocaleString() + "."
              },
              {
                step: isDiff ? "Subtract the rounded numbers" : "Add the rounded numbers",
                detail: ra.toLocaleString() + (isDiff ? " − " : " + ") + rb.toLocaleString() + " = ?",
                answer: String(est),
                hint: "Compute " + ra + (isDiff ? " − " : " + ") + rb + ".",
                reasonIfShown: "The estimated answer is " + est.toLocaleString() + "."
              }
            ]
          };
        }
        // Multi-digit addition with carrying
        const a = randInt(245, 589);
        const b = randInt(167, 378);
        const onesSum = (a % 10) + (b % 10);
        const carry1 = Math.floor(onesSum / 10);
        const tensSum = Math.floor((a % 100) / 10) + Math.floor((b % 100) / 10) + carry1;
        const total = a + b;
        return {
          fresh: true,
          subject: "Mathematics",
          skill: item.skill,
          prompt: "Add " + a + " + " + b + " step by step (starting in the ones place).",
          displayProblem: a + "  +  " + b + "  =  ?",
          steps: [
            {
              step: "Add the ones column (" + (a % 10) + " + " + (b % 10) + ")",
              detail: "What is the sum of the ones digits?",
              answer: String(onesSum),
              hint: "Add " + (a % 10) + " + " + (b % 10) + ".",
              reasonIfShown: (a % 10) + " + " + (b % 10) + " = " + onesSum + (carry1 ? " (write " + (onesSum % 10) + ", carry 1)." : "."),
              basicFact: { prompt: (a % 10) + " + " + (b % 10), expected: String(onesSum) }
            },
            {
              step: "Add the tens column" + (carry1 ? " (including the carried 1)" : ""),
              detail: "Compute " + Math.floor((a % 100) / 10) + " + " + Math.floor((b % 100) / 10) + (carry1 ? " + 1" : "") + ".",
              answer: String(tensSum),
              hint: "Don't forget any carried 1 from the ones column.",
              reasonIfShown: "The tens column totals " + tensSum + "."
            },
            {
              step: "Finish the hundreds column and write the full sum",
              detail: "Combine hundreds, tens, and ones for " + a + " + " + b + ".",
              answer: String(total),
              hint: "Check your place values carefully.",
              reasonIfShown: a + " + " + b + " = " + total + "."
            }
          ]
        };
      }
    }
  ];

  function createProblem(item) {
    const skillText = (item.skill || "") + " " + (item.prompt || "");
    for (const g of GENERATORS) {
      if (g.match.test(skillText)) {
        return g.build(item);
      }
    }
    // Fallback to item's own steps
    return {
      fresh: false,
      subject: item.subject || "Mathematics",
      skill: item.skill || "Step-by-step practice",
      prompt: item.prompt,
      displayProblem: item.prompt,
      steps: (item.steps || []).map(s => ({
        step: s.step,
        detail: s.hint || "",
        answer: s.answer,
        hint: s.hint || "Check Monarch's step carefully.",
        reasonIfShown: s.reasonIfShown || ("The right value for this step is " + s.answer + ".")
      }))
    };
  }

  global.MathEngine = { createProblem, checkStepAnswer };
})(window);
