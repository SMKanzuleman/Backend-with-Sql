const { faker } = require('@faker-js/faker'); 
const mysql = require('mysql2');
const express=require("express");
const path = require('path');
const app=express();
const methodOverride=require("method-override")

app.use(methodOverride("_method"));
app.use(express.urlencoded({extended:true}));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "/views"));


const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    database: 'Backend',
    password: '6969',
});
let getRandomUser=()=> {
    return[
        faker.string.uuid(),
        faker.internet.username(),
        faker.internet.email(),
        faker.internet.password(),
    ]
}
app.listen("8080",(req,res)=>{
    console.log("Server is runnig!")

})
app.get("/",(_req,res)=>{
    let count="select count(id) from user;"
    try {
        connection.query(count, (err, result) => {
            if (err) throw err;
            console.log(result[0]["count(id)"]);
            let cout = result[0]["count(id)"];
            res.render('home', { cout });
        });
    } catch (err) {
        console.log(err)
        res.send("There is some internal errors with database");
    }
})
app.get("/users", (req, res) => {
    let count = "select * from user;"
    try {
        connection.query(count, (err, users) => {
            if (err) throw err;
            res.render("users.ejs", {users});
        });
    } catch (err) {
        console.log(err)
        res.send("There is some internal errors with database");
    }
})
app.get("/users/:id/edit",(req,res)=>{
    let { id }=req.params;
    let q=`select * from user where id='${id}'`;
    try {
        connection.query(q, (err, result) => {
            if (err) throw err;
            let user=result[0];
            res.render("edit.ejs", { user });
        });
    } catch (err) {
        console.log(err)
        res.send("There is some internal errors with database");
    }

    console.log(q)
})
//update
app.patch("/user/:id",(req,res)=>{
    let { id } = req.params;
    let { uName: newUserName,pass:password} =req.body;
    let q = `select * from user where id='${id}'`;
    try {
        connection.query(q, (err, result) => {
            if (err) throw err;
            let user = result[0];
            if(password!=user.password){
                res.send("Ypu Entered Wrong Password")
            }
            else{
                // let q2 = `update user set userName='${newUserName}' where 'id=${id}'`;
                let q2 = `UPDATE user SET userName='${newUserName}' WHERE id='${id}'`;
                connection.query(q2,(err,result)=>{
                    if(err) throw err;
                    res.redirect("/users");
                })
            }
      
           
        });
    } catch (err) {
        console.log(err)
        res.send("There is some internal errors with database");
    }

})
// Show form to add a new user
app.get("/users/new", (req, res) => {
    res.render("add.ejs");
});
// Add new user to the database
app.post("/users", (req, res) => {
    let { userName, email, password } = req.body;
    let id = faker.string.uuid(); // generate random unique ID

    let q = `INSERT INTO user (id, userName, email, password)
             VALUES ('${id}', '${userName}', '${email}', '${password}')`;

    try {
        connection.query(q, (err, result) => {
            if (err) throw err;
            console.log("✅ New user added:", userName);
            res.redirect("/users");
        });
    } catch (err) {
        console.log(err);
        res.send("There was an error adding the user.");
    }
});



