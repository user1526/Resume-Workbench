(() => {
  "use strict";

  const headings = {
    personal: ["个人信息", "个人资料", "基本信息", "联系方式", "Personal Information", "Contact"],
    strengths: ["个人优势", "个人简介", "自我评价", "自我介绍", "职业概述", "求职简介", "Profile", "Summary"],
    work: ["工作经历", "工作经验", "职业经历", "任职经历", "职业履历", "Work Experience", "Employment"],
    projects: ["项目经历", "项目经验", "项目案例", "项目实践", "Projects", "Project Experience"],
    education: ["教育经历", "教育背景", "学习经历", "学历背景", "Education"],
    skills: ["专业技能", "职业技能", "技术能力", "技能特长", "技能清单", "技能", "Skills", "Technical Skills"]
  };
  const extraHeadings = [
    "实习经历", "荣誉奖项", "获奖经历", "资格证书", "证书", "培训经历", "校园经历", "社团经历",
    "科研经历", "志愿服务经历", "兴趣爱好", "出版物", "语言能力", "作品集", "Internships", "Awards",
    "Certifications", "Languages", "Interests", "Volunteer Experience", "Publications", "Portfolio"
  ];
  const headingKeys = new Map(Object.entries(headings).flatMap(([key, aliases]) =>
    aliases.map((name) => [name.toLowerCase(), key])));
  const extraNames = new Set(extraHeadings.map((name) => name.toLowerCase()));
  const coreOrder = ["personal", "strengths", "work", "projects", "education", "skills"];
  const repeated = new Set(["work", "projects", "education"]);
  const bullets = /^(?:[•●▪◦‣○■◆·]|[-*]\s|[（(][0-9一二三四五六七八九十]+[）)]|[0-9一二三四五六七八九十]+[、.．]\s*)/;
  const resumeTitle = /^(?:个人简历|求职简历|应聘简历|简历|个人履历|resume|résumé|curriculum vitae|cv)$/i;
  const pageNumber = /^(?:第\s*\d+\s*页(?:\s*[/／|｜]\s*共\s*\d+\s*页)?|page\s+\d+(?:\s+of\s+\d+)?|\d+\s*[/／]\s*\d+)$/i;
  const dateToken = "(?:19|20)\\d{2}(?:\\s*[./年-]\\s*(?:1[0-2]|0?[1-9])\\s*月?)?";
  const stopToken = "至今|迄今|现在|目前|Present|Current";
  const dateDelimiter = "\\s*[-–—－~～至到]\\s*";
  const periodPattern = "(" + dateToken + ")(?:" + dateDelimiter + "(" +
    dateToken + "|" + stopToken + ")|\\s*(" + stopToken + "))";
  const fullPeriod = new RegExp("^" + periodPattern + "$", "i");
  const periodAtEnd = new RegExp("(?:^|\\s|[|｜])(" + periodPattern + ")$", "i");
  const ongoingPattern = new RegExp("^(?:" + stopToken + ")$", "i");
  const degreePattern = /^(高中|中专|大专|专科|本科|学士|硕士(?:研究生)?|博士(?:研究生)?|其他)$/;
  const detailLabel = /^(内容|主要内容|工作内容|项目内容|项目描述|在校经历|经历描述|描述|个人分工|个人职责|项目职责|工作职责|负责内容|我的职责|职责|业绩|成绩|工作成绩|工作业绩|项目业绩|项目成果|工作成果|成果|成就|结果|Responsibilities|Description|Achievements|Results)\s*[：:]\s*(.*)$/i;
  const resultLabels = /^(?:业绩|成绩|工作成绩|工作业绩|项目业绩|项目成果|工作成果|成果|成就|结果|Achievements|Results)$/i;
  const descriptionLabels = /^(?:内容|主要内容|工作内容|项目内容|项目描述|在校经历|经历描述|描述|Description)$/i;
  const fieldPrefix = /^(?:公司名称|公司|单位|用人单位|项目名称|项目|学校名称|学校|院校)\s*[：:]\s*/;
  const jobField = /^(?:职位|职务|岗位|担任职位|职位类型|项目角色|角色|学历|专业|时间|在职时间|就读时间|起止时间|项目时间)\s*[：:]\s*(.*)$/;
  const workRole = /^(?:技术运营|网络安全|技术支持|IT技术支持|售前技术支持|售后技术支持|产品运营|项目经理|产品经理|项目负责人|负责人|参与者|项目成员|组长|成员|实习生|.{0,14}(?:工程师|专员|主管|经理|开发|运营|顾问|设计师|助理|负责人|技术支持|测试))$/i;
  const emailPattern = /[A-Z0-9.!#$%&'*+/=?^_{}~-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
  const phonePattern = /(?<![\d-])(?:\+?86[\s-]*)?1[3-9](?:[\s-]*\d){9}(?![\d-])/;
  const experiencePattern = /(?:\d+(?:\.\d+)?\s*(?:[-~～至]\s*\d+(?:\.\d+)?\s*)?年(?:以上|以内)?(?:的)?(?:工作|从业)经验|应届毕业生|无工作经验)/;
  const profileLabels = [
    "期望职位", "求职意向", "意向岗位", "目标职位", "应聘职位", "期望岗位", "期望城市", "意向城市",
    "求职城市", "工作城市", "现居城市", "现居", "姓\\s*名", "性别", "出生日期", "出生年月",
    "出生", "生日", "年龄", "籍贯", "微信号", "微信", "参加工作时间", "参加工作年月", "首次工作时间",
    "开始工作时间", "工作年限", "从业年限", "工作经验", "期望薪资", "薪资要求", "期望薪酬", "政治面貌",
    "手机号", "手机", "联系电话", "联系方式", "电话", "电子邮箱", "电子邮件", "联系邮箱", "邮箱",
    "Name", "Phone", "Email", "E-mail", "Date of Birth", "Hometown", "Target Role"
  ];
  const profilePattern = new RegExp("(" + profileLabels.join("|") + ")\\s*[：:]\\s*", "gi");

  function clean(value) {
    return String(value ?? "").replace(/[\u200b\u200e\u200f\u2060\ufeff]/g, "")
      .replace(/[\u00a0\u3000]/g, " ").trim();
  }

  function splitParts(row) {
    const parts = Array.isArray(row.parts) && row.parts.length ? row.parts : [row.text];
    return parts.flatMap((part) => clean(part).split(/\s*[|｜]\s*|\s{2,}/)).map(clean).filter(Boolean);
  }

  function makeDraft(filename) {
    const title = clean(filename).split(/[\\/]/).at(-1).replace(/\.pdf$/i, "").slice(0, 30);
    return {
      format: "resume-workbench",
      version: 1,
      title,
      language: "zh",
      inputRevision: "",
      personal: {},
      strengths: {},
      work: [],
      projects: [],
      education: [],
      skills: {},
      modules: [],
      layout: []
    };
  }

  function readHeading(value) {
    const text = value.replace(/^(?:[0-9]{1,2}[.、．)\]]|[一二三四五六七八九十]+[、.])\s*/, "");
    const match = /^([^：:]+?)(?:\s*[：:]\s*(.*))?$/.exec(text);
    if (!match) return null;
    const name = clean(match[1]);
    const key = headingKeys.get(name.toLowerCase());
    const inline = clean(match[2]);
    if (key && (!inline || key === "strengths" || key === "skills")) return { key, inline };
    if (extraNames.has(name.toLowerCase())) return { name, inline };
    return null;
  }

  function matchMonth(text) {
    const match = /^((?:19|20)\d{2})\s*[./年-]\s*(1[0-2]|0?[1-9])\s*月?$/.exec(text);
    if (!match) return "";
    return match[1] + "-" + match[2].padStart(2, "0");
  }

  function matchBirthday(text) {
    const match = /^((?:19|20)\d{2})\s*[-./年]\s*(1[0-2]|0?[1-9])\s*[-./月]\s*(3[01]|[12]\d|0?[1-9])\s*日?$/.exec(text);
    if (!match) return "";
    const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
    return date.getUTCDate() === Number(match[3]) ? date.toISOString().slice(0, 10) : "";
  }

  function labelValue(label, input, person) {
    const value = clean(input);
    if (!value) return true;
    const key = label.replace(/\s+/g, "").toLowerCase();
    if (/^(姓名|name)$/.test(key)) {
      person.name ||= value;
      return true;
    }
    if (/^(期望职位|求职意向|意向岗位|目标职位|应聘职位|期望岗位|targetrole)$/.test(key)) {
      person.targetRole ||= value;
      return true;
    }
    if (/^(期望城市|意向城市|求职城市|工作城市)$/.test(key)) {
      person.targetCity ||= value;
      return true;
    }
    if (/^(出生日期|出生年月|出生|生日|dateofbirth)$/.test(key)) {
      const birthday = matchBirthday(value);
      if (birthday) person.birthday ||= birthday;
      return Boolean(birthday);
    }
    if (/^(参加工作时间|参加工作年月|首次工作时间|开始工作时间)$/.test(key)) {
      const month = matchMonth(value);
      if (month) person.workStart ||= month;
      return Boolean(month);
    }
    if (/^(工作年限|从业年限|工作经验)$/.test(key)) {
      if (/^\d+(?:\.\d+)?\s*(?:年.*)?$/.test(value) || experiencePattern.test(value)) {
        person.experience ||= value;
        return true;
      }
      return false;
    }
    if (/^(期望薪资|薪资要求|期望薪酬)$/.test(key)) {
      const salary = /^(\d+(?:\.\d{1,2})?)\s*[kK千]?\s*(?:[-–—~～至]\s*(\d+(?:\.\d{1,2})?)\s*)?[kK千](?:\s*\/\s*月)?$/.exec(value);
      if (!salary) return false;
      person.salaryMin ||= salary[1];
      person.salaryMax ||= salary[2] || salary[1];
      return true;
    }
    if (/^(籍贯|hometown)$/.test(key)) {
      person.hometown ||= value;
      return true;
    }
    if (/^(微信号|微信)$/.test(key)) {
      person.wechat ||= value;
      return true;
    }
    if (/^性别$/.test(key) && /^[男女]$/.test(value)) {
      person.gender ||= value;
      return true;
    }
    if (/^政治面貌$/.test(key) && /^(群众|共青团员|中共党员|中共预备党员|民主党派|无党派人士|其他)$/.test(value)) {
      person.politics ||= value;
      return true;
    }
    return false;
  }

  function readPersonalRow(row, person, unmatched) {
    const text = row.text;
    if (resumeTitle.test(text)) return;
    const parts = splitParts(row);
    for (const part of parts) {
      const email = emailPattern.exec(part);
      const phone = phonePattern.exec(part);
      if (email) person.email ||= email[0];
      if (phone) person.phone ||= phone[0].replace(/\D/g, "").slice(-11);
      const details = clean(part.replace(emailPattern, "").replace(phonePattern, ""));
      const labels = Array.from(details.matchAll(profilePattern));
      const loose = clean(labels.length ? details.slice(0, labels[0].index) : details);
      if (loose) {
        const experience = experiencePattern.exec(loose);
        if (experience) person.experience ||= experience[0];
        const remainder = clean(loose.replace(experiencePattern, "")).replace(/^[\s,，;；]+|[\s,，;；]+$/g, "");
        if (/^[男女]$/.test(remainder)) {
          person.gender ||= remainder;
        } else if (remainder && !person.name && parts.length === 1 &&
          /^[\p{Script=Han}·]{2,7}$/u.test(remainder) && !resumeTitle.test(remainder)) {
          person.name = remainder;
        } else if (remainder) {
          unmatched.push(remainder);
        }
      }
      labels.forEach((match, index) => {
        const start = match.index + match[0].length;
        const end = labels[index + 1]?.index ?? details.length;
        const value = clean(details.slice(start, end)).replace(/[\s,，;；]+$/g, "");
        if (!labelValue(match[1], value, person)) unmatched.push(match[1] + "：" + value);
      });
    }
  }

  function decodePeriod(match, section) {
    const [source, beginning, ending, attachedOngoing] = match;
    const ongoing = Boolean(attachedOngoing || (ending && ongoingPattern.test(ending)));
    const date = section === "education" ? (value) => value?.slice(0, 4) || "" : matchMonth;
    const start = date(beginning);
    const end = ongoing || !ending ? "" : date(ending);
    const needsNote = !start || (!end && !ongoing);
    const note = needsNote ? "时间：" + source : "";
    return { start, end, ongoing, note };
  }

  function readEntry(row, section, next) {
    if (bullets.test(row.text) || detailLabel.test(row.text) || jobField.test(row.text)) return null;
    const parts = splitParts(row).map((part) => part.replace(fieldPrefix, ""));
    const datePart = parts.findIndex((part) => fullPeriod.test(part));
    let date = null;
    if (datePart >= 0 && parts.length > 1) {
      date = decodePeriod(fullPeriod.exec(parts[datePart]), section);
      parts.splice(datePart, 1);
    } else if (parts.length) {
      const combined = periodAtEnd.exec(parts.at(-1));
      if (combined && combined.index > 0) {
        date = decodePeriod(fullPeriod.exec(combined[1]), section);
        parts[parts.length - 1] = clean(parts.at(-1).slice(0, combined.index));
      }
    }
    const explicit = fieldPrefix.test(row.text);
    const multipart = parts.length > 1 && (section === "education" || workRole.test(parts[1]));
    const nextLabel = next && detailLabel.exec(next.text)?.[1];
    const followedByDetails = next && (jobField.test(next.text) ||
      (nextLabel && (descriptionLabels.test(nextLabel) || (multipart && !resultLabels.test(nextLabel)))));
    const possibleHeader = parts.length > 0 && parts.length <= 4 && parts.every((part) =>
      part.length <= 70 && !/[。！？；;!?]/.test(part));
    if (!possibleHeader || !(date || explicit || (followedByDetails && (multipart || row.text.length <= 50)))) {
      return null;
    }
    const title = parts[0];
    if (!title) return null;
    const { start = "", end = "", ongoing = false, note = "" } = date || {};
    const record = { title, role: "", start, end, ongoing, description: "" };
    const details = { record, description: [], result: [], target: "description" };
    if (section === "education") {
      const index = parts.findIndex((part, position) => position > 0 && degreePattern.test(part));
      if (index > 0) {
        record.role = degreeValue(parts[index]);
        record.major = parts.slice(1).filter((_, position) => position !== index - 1).join(" ");
      } else {
        record.major = parts.slice(1).join(" ");
      }
    } else {
      record.role = parts.slice(1).join(" ");
      record.result = "";
    }
    if (note) details.description.push({ text: note, fromLabel: true });
    return details;
  }

  function degreeValue(value) {
    if (value === "学士") return "本科";
    if (value === "专科") return "大专";
    return value.replace(/研究生$/, "");
  }

  function readEntryField(block, row, section) {
    const match = jobField.exec(row.text);
    if (!match) return false;
    const value = clean(match[1]);
    if (/^(?:职位|职务|岗位|担任职位|职位类型|项目角色|角色)\s*[：:]/.test(row.text)) {
      block.record.role ||= value;
      return true;
    }
    if (section === "education" && /^学历\s*[：:]/.test(row.text) && degreePattern.test(value)) {
      block.record.role ||= degreeValue(value);
      return true;
    }
    if (section === "education" && /^专业\s*[：:]/.test(row.text)) {
      block.record.major ||= value;
      return true;
    }
    const period = fullPeriod.exec(value);
    if (period) {
      const { start, end, ongoing, note } = decodePeriod(period, section);
      block.record.start ||= start;
      block.record.end ||= end;
      block.record.ongoing ||= ongoing;
      if (note) block.description.push({ ...row, text: note, fromLabel: true });
      return true;
    }
    return false;
  }

  function addDetail(block, row, section) {
    if (readEntryField(block, row, section)) return;
    const match = detailLabel.exec(row.text);
    if (!match) {
      block[block.target].push(row);
      return;
    }
    const [, label, value] = match;
    if (resultLabels.test(label) && section !== "education") {
      block.target = "result";
      if (value) block.result.push({ ...row, text: value, fromLabel: true });
      return;
    }
    block.target = "description";
    if (descriptionLabels.test(label)) {
      if (value) block.description.push({ ...row, text: value, fromLabel: true });
      return;
    }
    block.description.push({ ...row, fromLabel: true });
  }

  function joinLines(rows) {
    const right = Math.max(0, ...rows.filter((row) => !row.fromLabel).map((row) => row.right || 0));
    let output = "";
    let previous = null;
    for (const row of rows) {
      if (!previous) {
        output = row.text;
        previous = row;
        continue;
      }
      const indented = row.x !== undefined && previous.x !== undefined && row.x - previous.x > .018;
      const gap = row.page === previous.page && row.y !== undefined && previous.y !== undefined &&
        row.height > 0 && row.y - previous.y > row.height * 2.8;
      const terminal = /[。！？；:：!?]$/.test(previous.text);
      const nearRight = previous.right > 0 && right > .55 && previous.right >= right - .03;
      const newParagraph = row.fromLabel || bullets.test(row.text) || indented || gap || terminal || !nearRight;
      const space = /[a-z0-9]$/i.test(previous.text) && /^[a-z0-9]/i.test(row.text);
      output += (newParagraph ? "\n" : space ? " " : "") + row.text;
      previous = row;
    }
    return output;
  }

  function parse(pages, filename = "") {
    const draft = makeDraft(filename);
    const unmatched = [];
    const warnings = [];
    const sections = ["personal"];
    const blocks = { strengths: [], skills: [] };
    const entries = { work: [], projects: [], education: [] };
    const lines = pages.flatMap((rows, page) => rows.map((row) =>
      ({ ...row, text: clean(row.text), page }))).filter((row) => row.text && !pageNumber.test(row.text));
    let section = "personal";
    let entry = null;
    let count = 0;
    for (let index = 0; index < lines.length; index++) {
      const row = lines[index];
      const heading = readHeading(row.text);
      if (heading) {
        count++;
        entry = null;
        if (heading.key) {
          section = heading.key;
        } else {
          section = "module-" + draft.modules.length;
          draft.modules.push({ id: section, kind: "custom", name: heading.name, values: {} });
          blocks[section] = [];
        }
        if (!sections.includes(section)) sections.push(section);
        if (heading.inline) blocks[section].push({ ...row, text: heading.inline });
      } else if (section === "personal") {
        readPersonalRow(row, draft.personal, unmatched);
      } else if (repeated.has(section)) {
        const start = readEntry(row, section, lines[index + 1]);
        if (start) {
          entries[section].push(start);
          entry = start;
        } else if (entry) {
          addDetail(entry, row, section);
        } else {
          unmatched.push(row.text);
        }
      } else {
        blocks[section].push(row);
      }
    }

    for (const [key, rows] of Object.entries(blocks)) {
      const text = joinLines(rows);
      if (key === "strengths" || key === "skills") draft[key].description = text;
      else draft.modules.find((module) => module.id === key).values.description = text;
    }
    for (const [key, values] of Object.entries(entries)) {
      draft[key] = values.map(({ record, description, result }) => {
        record.description = joinLines(description);
        if (key !== "education") record.result = joinLines(result);
        return record;
      });
    }
    draft.layout = [...sections, ...coreOrder.filter((key) => !sections.includes(key))]
      .map((key) => ({ key, visible: true }));
    if (lines.length && !count) warnings.push("未找到常见简历栏目，请核对待整理原文。");
    return { draft, unmatched, warnings };
  }

  globalThis.resumePdfParser = { parse };
})();
