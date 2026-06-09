const http = require("http");
const fs = require("fs");
const url = require("url");

const server = http.createServer((req, res) => {

    if (req.url === "/") {

        let students = JSON.parse(
            fs.readFileSync("text.json", "utf8")
        );

        let list = "";

        for (let i = 0; i < students.length; i++) {
            list += `
                <li>
                    ${students[i].name} |
                    ${students[i].age} |
                    ${students[i].occupation}

                    <a href="/edit?id=${i}">Edit</a>

                    <a href="/delete?id=${i}">
                        Delete
                    </a>
                </li>
            `;
        }

        let html = fs.readFileSync("index.html", "utf8");

        html = html.replace("{{name}}", "");
        html = html.replace("{{age}}", "");
        html = html.replace("{{occupation}}", "");
        html = html.replace("{{action}}", "/submit");
        html = html.replace("{{button}}", "Submit");
        html = html.replace("{{list}}", list);

        res.end(html);
    }

    else if (req.url.startsWith("/submit")) {

        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {

            let data = new URLSearchParams(body);

            let name = data.get("name");
            let age = data.get("age");
            let occupation = data.get("occupation");

            if (
                name === "" ||
                age === "" ||
                occupation === ""
            ) {
                return res.end("All fields are required");
            }

            let students = JSON.parse(
                fs.readFileSync("text.json", "utf8")
            );

            students.push({
                name,
                age,
                occupation
            });

            fs.writeFileSync(
                "text.json",
                JSON.stringify(students, null, 2)
            );

            res.writeHead(302, {
                Location: "/"
            });
            res.end();
        });
    }

    else if (req.url.startsWith("/delete")) {

        let query = url.parse(req.url, true).query;

        let students = JSON.parse(
            fs.readFileSync("text.json", "utf8")
        );

        students.splice(query.id, 1);

        fs.writeFileSync(
            "text.json",
            JSON.stringify(students, null, 2)
        );

        res.writeHead(302, {
            Location: "/"
        });
        res.end();
    }

    else if (req.url.startsWith("/edit")) {

        let query = url.parse(req.url, true).query;

        let students = JSON.parse(
            fs.readFileSync("text.json", "utf8")
        );

        let student = students[query.id];

        let list = "";

        for (let i = 0; i < students.length; i++) {
            list += `
                <li>
                    ${students[i].name} |
                    ${students[i].age} |
                    ${students[i].occupation}

                    <a href="/edit?id=${i}">Edit</a>

                    <a href="/delete?id=${i}">
                        Delete
                    </a>
                </li>
            `;
        }

        let html = fs.readFileSync("index.html", "utf8");

        html = html.replace("{{name}}", student.name);
        html = html.replace("{{age}}", student.age);
        html = html.replace("{{occupation}}", student.occupation);
        html = html.replace(
            "{{action}}",
            `/update?id=${query.id}`
        );
        html = html.replace("{{button}}", "Update");
        html = html.replace("{{list}}", list);

        res.end(html);
    }

    else if (req.url.startsWith("/update")) {

        let query = url.parse(req.url, true).query;

        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {

            let data = new URLSearchParams(body);

            let students = JSON.parse(
                fs.readFileSync("text.json", "utf8")
            );

            students[query.id] = {
                name: data.get("name"),
                age: data.get("age"),
                occupation: data.get("occupation")
            };

            fs.writeFileSync(
                "text.json",
                JSON.stringify(students, null, 2)
            );

            res.writeHead(302, {
                Location: "/"
            });
            res.end();
        });
    }

});

server.listen(3005, () => {
    console.log("Server running on http://localhost:3005");
});