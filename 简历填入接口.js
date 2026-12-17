/*
 * 简历工作台的本地写入接口。将本文件和「index.html」放在同一文件夹。
 *
 * 文案经用户确认后，用 JSON 序列化生成下面赋值语句的右侧。
 * 每次写入使用新的 revision（1–80 位英数字、连字符或下划线）。
 * 打开的工作台会自动读取，新打开时也会读取。工作台会记住最近应用的 revision。
 *
 * 最小示例
 * globalThis.resumeWorkbenchInput = {
 *   "revision": "resume-20261123-01",
 *   "patch": {
 *     "personal": { "experience": "5年工作经验" },
 *     "strengths": { "description": "第一段\n\n第二段" }
 *   }
 * };
 *
 * 省略的栏目和个人信息字段会保留。空字符串会清空指定字段。
 * work、projects、education 的数组各自替换对应栏的完整列表。
 * 局部修改重复栏目时，应保留该栏其他条目，一并写入新数组。
 *
 * 个人信息 personal
 *   name 姓名，birthday 生日（YYYY-MM-DD），targetRole 期望职位，
 *   targetCity 期望城市，email 邮箱，phone 11 位电话，workStart 参加工作年月（YYYY-MM），
 *   experience 旧简历所写的工作年限，gender 性别，wechat 微信号，hometown 籍贯，
 *   salaryMin 和 salaryMax 薪资（以 K 为单位），politics 政治面貌，photo 头像数据 URL。
 *   从旧简历提取信息时，只写入原文明确的值。年龄不能换算为生日，城市不能视作籍贯。
 *   只有工作年限时用 experience。已知参加工作年月时用 workStart。
 *   两项同时存在时，PDF 使用 workStart 计算的年限。
 *
 * 其他栏目
 *   strengths 和 skills 的字段是 description。
 *   work 条目包含 title（公司）、role（职位类型）、start、end、ongoing、description、result。
 *   projects 条目同上，title 是项目名称，role 是项目角色。
 *   education 条目包含 title（学校）、role（学历）、major、start、end、ongoing、description。
 *   工作和项目日期用 YYYY-MM，教育日期用 YYYY。ongoing 用 true 或 false，其他字段用字符串。
 *   title 与 language 是整份简历的文件名和标签语言（zh 或 en）。
 *   modules 与 layout 可使用工作台 JSON 备份中的对应结构。省略时继续使用当前设置。
 */
globalThis.resumeWorkbenchInput = null;
