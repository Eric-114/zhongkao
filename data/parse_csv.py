"""将CSV评分标准转为JSON"""
import json, re, csv, io

def parse_time(s):
    """解析 '3' 57"' 格式为 {'min': 3, 'sec': 57}"""
    if not s or not s.strip():
        return None
    s = s.strip().replace('"', '').replace("'", "'")
    m = re.match(r"(\d+)\s*'\s*(\d+)", s)
    if m:
        return {"min": int(m.group(1)), "sec": int(m.group(2))}
    return None

def parse_float(s):
    if not s or not s.strip():
        return None
    return float(s.strip())

def parse_int(s):
    if not s or not s.strip():
        return None
    return int(s.strip())

# 男生CSV
male_csv = """项目分值,1000米跑(分秒),200米游泳(分秒),4分钟跳绳(个),立定跳远(厘米),50米跑(秒),引体向上(次),前掷实心球(米),后抛实心球(米),篮球全场运球(秒),篮球半场运球上篮(秒),排球技能(次),足球技能(秒),乒乓球技能(次)
100,3' 57",4' 48",400,225,7.7,10,9.6,13.9,12.8,20,45,7.5,28
95,4' 02",5' 00",395,220,7.8,9,9.3,13.6,13.2,21,43,8.4,27
90,4' 07",5' 12",390,215,7.9,8,9.0,13.3,13.8,22,40,9.4,26
85,4' 14",5' 24",385,208,8.0,7,8.7,13.0,14.4,23,37,10.1,25
80,4' 22",5' 36",380,200,8.1,6,8.4,12.7,15.2,24,34,10.8,24
78,4' 27",5' 48",376,198,8.2,,8.1,12.4,15.6,25,31,11.6,23
76,4' 32",6' 00",372,196,8.3,5,7.8,12.1,16,27,29,12.4,22
74,4' 37",6' 12",368,194,8.4,,7.5,11.8,16.5,29,26,13.2,21
72,4' 42",6' 24",364,192,8.5,4,7.2,11.5,17,31,23,14.1,20
70,4' 47",6' 36",360,190,8.7,,6.9,11.3,17.5,33,20,14.5,19
68,4' 52",6' 48",356,188,8.9,3,6.6,11.1,18,35,18,14.7,18
66,4' 57",7' 00",352,186,9.1,,6.3,10.9,18.5,37,16,14.9,17
64,5' 02",7' 12",348,184,9.3,2,6.0,10.7,19,39,14,15.1,16
62,5' 07",7' 24",344,182,9.5,,5.7,10.5,19.5,41,12,15.3,15
60,5' 12",7' 36",340,180,9.9,1,5.4,10.3,20,43,10,15.5,14"""

# 女生CSV
female_csv = """项目分值,800米跑(分秒),200米游泳(分秒),4分钟跳绳(个),立定跳远(厘米),50米跑(秒),1分钟仰卧起坐(次),前掷实心球(米),后抛实心球(米),篮球全场运球(秒),篮球半场运球上篮(秒),排球技能(次),足球技能(秒),乒乓球技能(次)
100,3' 47",5' 08",405,176,8.7,42,6.7,10.2,14.8,26,40,8.1,28
95,3' 54",5' 20",400,170,8.8,40,6.5,9.9,15.2,27,38,10.2,27
90,4' 01",5' 32",395,164,8.9,38,6.3,9.6,15.8,28,35,12.3,26
85,4' 09",5' 44",390,158,9.0,36,6.1,9.3,16.4,30,32,13.6,25
80,4' 17",5' 56",385,152,9.1,33,5.9,9.0,17.2,32,29,14.9,24
78,4' 22",6' 08",381,150,9.2,31,5.7,8.7,17.6,34,26,16.2,23
76,4' 27",6' 20",377,148,9.3,29,5.5,8.4,18,36,23,18,22
74,4' 32",6' 32",373,146,9.4,27,5.3,8.1,18.5,38,20,19.8,21
72,4' 37",6' 44",369,144,9.5,25,5.1,7.8,19,42,18,21.6,20
70,4' 42",6' 56",365,142,9.7,24,4.9,7.6,19.5,46,16,21.9,19
68,4' 47",7' 08",361,140,9.9,23,4.7,7.4,20,50,14,22.1,18
66,4' 52",7' 20",357,138,10.1,22,4.5,7.2,20.5,54,12,22.4,17
64,4' 57",7' 32",353,136,10.3,21,4.3,7.0,21,58,10,22.7,16
62,5' 02",7' 44",349,134,10.5,20,4.1,6.8,21.5,62,8,23,15
60,5' 07",7' 56",345,132,10.9,19,3.9,6.6,22,66,7,23.3,14"""

def parse_csv(csv_text, time_cols, gender):
    reader = csv.DictReader(io.StringIO(csv_text.strip()))
    result = {}
    # 初始化所有项目数组
    first = True
    for row in reader:
        score = int(row["项目分值"])
        for key, val in row.items():
            if key == "项目分值":
                continue
            # 确定列的映射名
            col_map = {
                "1000米跑(分秒)": "run1000m",
                "800米跑(分秒)": "run800m",
                "200米游泳(分秒)": "swim200m",
                "4分钟跳绳(个)": "ropeSkip4min",
                "立定跳远(厘米)": "longJump",
                "50米跑(秒)": "sprint50m",
                "引体向上(次)": "pullup",
                "1分钟仰卧起坐(次)": "situps",
                "前掷实心球(米)": "shotputFront",
                "后抛实心球(米)": "shotputBack",
                "篮球全场运球(秒)": "basketballFull",
                "篮球半场运球上篮(秒)": "basketballHalf",
                "排球技能(次)": "volleyball",
                "足球技能(秒)": "football",
                "乒乓球技能(次)": "pingpong",
            }
            # 判定是否为时间列 — 用原始列名检查
            is_time = key in time_cols
            mapped = col_map[key]

            if mapped not in result:
                result[mapped] = []
            if is_time:
                parsed = parse_time(val)
                if parsed:
                    result[mapped].append({"value": parsed, "score": score})
            elif mapped in ("pullup", "situps", "ropeSkip4min", "longJump", "volleyball", "pingpong"):
                parsed = parse_int(val)
                if parsed is not None:
                    result[mapped].append({"value": parsed, "score": score})
            else:
                parsed = parse_float(val)
                if parsed is not None:
                    result[mapped].append({"value": parsed, "score": score})

    return result

# 时间类列
male_time_cols = {"1000米跑(分秒)", "200米游泳(分秒)"}
female_time_cols = {"800米跑(分秒)", "200米游泳(分秒)"}

male_data = parse_csv(male_csv, male_time_cols, "male")
female_data = parse_csv(female_csv, female_time_cols, "female")

output = {
    "_meta": {
        "description": "陕西省初中学业水平体育与健康统一考试内容及成绩转化标准（100分制）",
        "minScore": 60,
        "note": "若考生某项目完成测试但未达到本表中最低成绩标准，则按本表该项目最低分数60分计分"
    },
    "male": male_data,
    "female": female_data
}

with open("data/score_standard.json", "w", encoding="utf-8") as f:
    json.dump(output, f, ensure_ascii=False, indent=2)

print("OK — data/score_standard.json written")
print(f"Male items: {list(male_data.keys())}")
print(f"Female items: {list(female_data.keys())}")
for k, v in male_data.items():
    print(f"  male.{k}: {len(v)} entries, range {v[-1]['score']}-{v[0]['score']}")