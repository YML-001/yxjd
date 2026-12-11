(function (global) {
  var EXTRA_KEY = "csu-extra-trainings";
  var MANUAL_KEY = "csu-expert-lessons";
  var EXPERTS = [
    {name:"张明辉", gender:"男", org:"中南大学", topic:"大学生心理健康教育", type:"心理", phone:"13800001001", email:"zmh@csu.edu.cn", bio:"张明辉教授，中南大学心理学系博士生导师。长期从事大学生心理健康教育研究工作，主持国家社科基金项目2项、省部级项目5项。近年来致力于辅导员心理健康教育能力培训。"},
    {name:"李秀芳", gender:"女", org:"湖南大学", topic:"辅导员职业能力提升", type:"心理", phone:"13800001002", email:"lxf@hnu.edu.cn", bio:"长期从事辅导员职业能力培训。"},
    {name:"王建国", gender:"男", org:"湖南师范大学", topic:"学生思想政治教育", type:"舆情", phone:"13800001003", email:"—", bio:"研究方向为学生思想政治教育与舆情引导。"},
    {name:"陈晓燕", gender:"女", org:"中南大学", topic:"危机干预与管理", type:"心理", phone:"13800001004", email:"—", bio:"主要从事心理危机干预培训。"},
    {name:"刘强", gender:"男", org:"教育部学生资助中心", topic:"学生资助政策解读", type:"舆情", phone:"13800001005", email:"—", bio:"主要从事学生资助政策解读。"},
    {name:"赵丽华", gender:"女", org:"湖南省教育厅", topic:"就业指导与职业规划", type:"心理", phone:"13800001006", email:"—", bio:"主要从事就业指导与职业规划培训。"},
    {name:"孙伟", gender:"男", org:"中南大学", topic:"网络思政教育", type:"舆情", phone:"13800001007", email:"—", bio:"主要从事网络思政教育培训。"},
    {name:"周敏", gender:"女", org:"长沙理工大学", topic:"班级管理艺术", type:"心理", phone:"13800001008", email:"—", bio:"主要从事班级管理培训。"}
  ];
  var TRAININGS = [
    {name:"2025年全国高校辅导员骨干培训班", teachers:["刘强"], start:"2025-03-10", end:"2025-03-14"},
    {name:"湖南省辅导员素质能力提升培训", teachers:["赵丽华"], start:"2025-04-01", end:"2025-04-03"},
    {name:"心理危机干预专题研修", teachers:["张明辉"], start:"2025-05-15", end:"2025-05-16"},
    {name:"网络思政教育能力培训", teachers:["孙伟"], start:"2025-06-01", end:"2025-06-02"},
    {name:"辅导员科研能力提升培训班", teachers:["赵丽华"], start:"2025-07-08", end:"2025-07-12"},
    {name:"学生就业指导培训", teachers:["刘强"], start:"2025-09-20", end:"2025-09-22"},
    {name:"新时代学生管理法律知识培训", teachers:["王建国"], start:"2025-11-05", end:"2025-11-08"},
    {name:"新入职辅导员上岗培训", teachers:["张明辉"], start:"2026-03-12", end:"2026-03-14"}
  ];
  function load(key) {
    try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { return []; }
  }
  function findExpert(name) {
    for (var i = 0; i < EXPERTS.length; i++) if (EXPERTS[i].name === name) return EXPERTS[i];
    return EXPERTS[0];
  }
  function timeText(item) {
    if (item.time) return item.time;
    if (item.start && item.end && item.start !== item.end) return item.start + " 至 " + item.end;
    return item.start || item.end || "—";
  }
  function lessonsFor(name) {
    var expert = findExpert(name);
    var rows = [];
    TRAININGS.concat(load(EXTRA_KEY)).forEach(function (item) {
      if (!item.teachers || item.teachers.indexOf(expert.name) === -1) return;
      rows.push({
        time: timeText(item),
        place: item.place || "—",
        title: item.lecture || expert.topic,
        theme: item.name,
        source: "培训记录"
      });
    });
    load(MANUAL_KEY).forEach(function (item) {
      if (item.teacher !== expert.name) return;
      rows.push({time: item.time, place: item.place, title: item.title, theme: item.theme, source: "增加上课记录"});
    });
    return {expert: expert, rows: rows};
  }
  function addLesson(teacher, lesson) {
    var list = load(MANUAL_KEY);
    lesson.teacher = teacher;
    list.push(lesson);
    localStorage.setItem(MANUAL_KEY, JSON.stringify(list));
  }
  global.CSUExperts = {lessonsFor: lessonsFor, addLesson: addLesson};
})(window);
