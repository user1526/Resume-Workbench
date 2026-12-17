(() => {
  "use strict";

  const themes = [
    { id: "classic", name: "经典", description: "黑白横线，传统单栏排版。", swatch: "#343f4b" },
    { id: "azuresky", name: "晴空蓝", description: "左对齐页首，细蓝线串起各栏。", swatch: "#135da9" },
    { id: "greenline", name: "青岚绿", description: "浅绿页首与窄边栏标记。", swatch: "#176555" },
    { id: "editorial", name: "墨页", description: "宋体姓名，窄横线配少量暖红。", swatch: "#8b413b" }
  ];

  const style = `
.resume[data-theme="azuresky"] {
  --cv-ink: #263c52;
  --cv-accent: #164b81;
  --cv-marker: #1269b2;
}
.resume[data-theme="azuresky"] .resume-header {
  align-items: center;
  padding: 2.8mm 0 3.2mm;
  margin-bottom: 5.8mm;
  border-top: 2pt solid #2474bd;
  border-bottom: .65pt solid #a7c5e2;
}
.resume[data-theme="azuresky"] .resume-identity {
  text-align: left;
}
.resume[data-theme="azuresky"] .resume-name {
  color: #173e68;
  font-size: 25pt;
}
.resume[data-theme="azuresky"] .identity-line {
  justify-content: flex-start;
}
.resume[data-theme="azuresky"] .cv-photo {
  width: 23.5mm;
  height: 23.5mm;
  border-radius: 2mm;
}
.resume[data-theme="azuresky"] .cv-section-title {
  display: flex;
  align-items: center;
  gap: 2.5mm;
  margin-bottom: 2.4mm;
  padding-bottom: 0;
  border-bottom: 0;
  font-size: 14.2pt;
}
.resume[data-theme="azuresky"] .cv-section-title::after {
  content: "";
  flex: 1 0 6mm;
  height: 0;
  border-top: .65pt solid #b4cee7;
}
.resume[data-theme="azuresky"] .entry-identity strong,
.resume[data-theme="azuresky"] .cv-body-label {
  color: #203f5e;
}

.resume[data-theme="greenline"] {
  --cv-ink: #29453e;
  --cv-accent: #1a594c;
  --cv-marker: #287869;
}
.resume[data-theme="greenline"] .resume-header {
  align-items: center;
  padding: 3.2mm 4mm;
  margin-bottom: 5.3mm;
  background: #eff7f4;
  border: .6pt solid #bdd9ce;
  border-radius: 2mm;
}
.resume[data-theme="greenline"] .resume-identity {
  text-align: left;
}
.resume[data-theme="greenline"] .resume-name {
  color: #164b40;
  font-size: 23.5pt;
}
.resume[data-theme="greenline"] .identity-line {
  justify-content: flex-start;
}
.resume[data-theme="greenline"] .cv-photo {
  width: 22mm;
  height: 22mm;
  border: .7pt solid #adcabf;
  border-radius: 2.4mm;
}
.resume[data-theme="greenline"] .cv-section-title {
  padding: .7mm 0 .7mm 2.7mm;
  margin-bottom: 2.6mm;
  border-bottom: 0;
  border-inline-start: 2pt solid #338473;
  font-size: 14pt;
}
.resume[data-theme="greenline"] .entry-identity strong,
.resume[data-theme="greenline"] .cv-body-label {
  color: #245349;
}

.resume[data-theme="editorial"] {
  --cv-ink: #343335;
  --cv-accent: #363033;
  --cv-marker: #86443e;
}
.resume[data-theme="editorial"] .resume-header {
  align-items: center;
  padding-bottom: 3.8mm;
  margin-bottom: 5.7mm;
  border-bottom: 1pt solid #a87369;
}
.resume[data-theme="editorial"] .resume-name {
  color: #312b30;
  font: 700 27pt/1.16 "Songti SC", SimSun, "Noto Serif CJK SC", Georgia, serif;
  letter-spacing: .075em;
}
.resume[data-theme="editorial"] .cv-photo {
  width: 23mm;
  height: 23mm;
  padding: .8mm;
  border: .65pt solid #a69791;
}
.resume[data-theme="editorial"] .cv-section-title {
  margin-bottom: 2.6mm;
  padding-bottom: 1.3mm;
  border-bottom: .55pt solid #b8a49d;
  font-size: 14pt;
}
.resume[data-theme="editorial"] .cv-section-title::before {
  content: "";
  display: inline-block;
  width: 2mm;
  height: .65mm;
  margin-inline-end: 2mm;
  vertical-align: .26em;
  background: #8e4941;
}
.resume[data-theme="editorial"] .cv-body-label {
  color: #63423f;
}

.resume:is([data-theme="azuresky"], [data-theme="greenline"], [data-theme="editorial"]) li::marker {
  color: var(--cv-marker);
}
`;

  globalThis.resumeThemes = {
    defaultId: "classic",
    themes,
    renderStyle: () => style
  };
})();
