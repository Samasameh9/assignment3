// part one
// 1) What is the Node.js Event Loop?
/*
The Node.js Event Loop manages the execution of asynchronous callbacks.
It waits until the call stack finishes executing all synchronous code, 
then moves ready callbacks to the call stack according to the event loop's phases and priority rules.
*/
//======================================
//2) What is Libuv and What Role Does It Play in Node.js?
/*
-Libuv is a multi platform support library with a focus on asynchronous I/O based on event loop.
-Role in node.js libuv provides the Event Loop and manages asynchronous operations. It handles tasks like file system operations, networking, DNS,
and uses a thread pool (4 threads by default) for operations that cannot be handled by the operating system directly.
*/
//======================================
//3) How Does Node.js Handle Asynchronous Operations Under the Hood?
/*
Node.js handles asynchronous operations using Libuv and the Event Loop. 
Async tasks are delegated to the OS or thread pool, and the Event Loop executes their callbacks when the call stack is empty according to the event loop phases.
*/
//=====================================
//4) What is the Difference Between the Call Stack, Event Queue, and Event Loop in Node.js?
/*
-Call stack is where JavaScript executes synchronous code example:console.log().
-Event Queue is the queue store asynchronous callbacks that are ready to be executed after their operations complete.
-Event Loop is continuously checks if the Call Stack is empty.
When the Call Stack is empty, it moves callbacks from the Event Queue to the Call Stack for execution.
*/
//=====================================
//5) What is the Node.js Thread Pool and How to Set the Thread Pool Size?
/*
-Node.js Thread Pool is 4 threads provided by libuv that handles certain asynchronous operations that cannot be handled directly
by the operating system.
- We can change the thread pool size using:
UV_THREADPOOL_SIZE=8 node main.js

This changes the thread pool size from 4 threads to 8 threads.
*/
//======================================
//6) How Does Node.js Handle Blocking and Non-Blocking Code Execution?
/*
handle blocking code by single thread which can block the event loop,
while non blocking code handle through libuv and event loop , allowing node.js to continue execution.
*/
//=======================================================================
// part two

const express = require("express");
const fs = require("node:fs");
const path = require("node:path");
const { resolve } = require("node:path");
const app = express();
let port = 3000;

app.use(express.json());

//1) Add user
app.post("/user", (req, res) => {
  const { name, age, email } = req.body;
  fs.readFile(path.resolve("./users.json"), "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({
        message: "Failed to read file",
      });
    }
    const users = JSON.parse(data);
    const userExist = users.find(user => user.email === email);
    if (userExist) {
      return res.status(409).json({
        message: "Email already exists",
      });
    }
    const newUser = {
      id: Date.now(),
      name,
      age,
      email,
    };
    users.push(newUser);
    fs.writeFile(
      path.resolve("./users.json"),
      JSON.stringify(users),
      (err) => {
        if (err) {
          return res.status(500).json({
            message: "Error saving user",
          });
        }
        return res.status(201).json({
          message: "User added successfully",
        });
      }
    );
  });
});
//2) update
app.patch("/user/:userId", (req, res) => {
  const { userId } = req.params;
  const { name, age, email } = req.body;

  fs.readFile(path.resolve("./users.json"), "utf-8", (error, data) => {
    if (error) {
      return res.status(500).json({
        message: "Failed to read file",
      });
    }
    const users = JSON.parse(data);
    const userExist = users.find(
      (user) => user.id === Number(userId)
    );

    if (!userExist) {
      return res.status(404).json({
        message: "User ID not found",
      });
    }

    let updatedFields = [];
    if (name !== undefined) {
      userExist.name = name;
      updatedFields.push("name");
    }
    if (age !== undefined) {
      userExist.age = age;
      updatedFields.push("age");
    }
    if (email !== undefined) {
      userExist.email = email;
      updatedFields.push("email");
    }

    fs.writeFile(
      path.resolve("./users.json"),
      JSON.stringify(users),
      (err) => {
        if (err) {
          return res.status(500).json({
            message: "Failed to save file",
          });
        }
        return res.status(200).json({
          message: ` User ${updatedFields} updated successfully`,
        });
      }
    );
  });
});

//3) delete user
app.delete("/user/{:id}", (req, res) => {
  const id = req.params.id || req.body.id;
  fs.readFile(path.resolve("./users.json"), "utf-8", (error, data) => {
    if (error) {
      return res.status(500).json({
        message: "Failed to read file",
      });
    }
    const users = JSON.parse(data);
    const userIndex = users.findIndex(
      (user) => user.id === Number(id)
    );
    if (userIndex === -1) {
      return res.status(404).json({
        message: "User not found",
      });
    }
    users.splice(userIndex, 1);
    fs.writeFile(
      path.resolve("./users.json"),
      JSON.stringify(users),
      (error) => {
        if (error) {
          return res.status(500).json({
            message: "Failed to update file",
          });
        }

        return res.status(200).json({
          message: "User deleted successfully",
        });
      }
    );
  });
});

//4) search by name
app.get("/user/getByName",(req,res,next)=>{
 const {key=""}=req.query
 fs.readFile(path.resolve("./users.json"),"utf-8",(error,data)=>{
  if(error){
    return res.status(500).json({
        message: "Failed to read file",
      });
  }
  const users=JSON.parse(data)
  const account=users.find(user=>user.name.toLowerCase()==key.toLowerCase())
  if(!account){
     return res.status(404).json({ message: "User name not found" });

  }else{
     return res.status(200).json({ message: "Done",account});

  }
 })
})

//5) get all users
app.get("/user",(req,res,next)=>{
  fs.readFile(path.resolve("./users.json"),"utf-8",(error,data)=>{
    if(error){
    return  res.status(500).json({message:"failed to read file"})
    }
    else{
      const users=JSON.parse(data)
        return res.status(200).json({message:"Done",users})
      
    }
  })
})  

//6)filter users by min age
app.get("/user/filter",(req,res,next)=>{
  const {minAge= 0}=req.query
  fs.readFile(path.resolve("./users.json"),"utf-8",(error,data)=>{
    if(error){
      return res.status(500).json({message:"failed to read file"})
    }
    const users=JSON.parse(data)
    const accounts=users.filter(user=>user.age>=Number(minAge))
    if(accounts.length==0){
      return res.status(404).json({message:"no user found"})
    }
    return res.status(200).json({message:"Done",accounts})
  })
})

//7) get user by id
app.get("/user/:id",(req,res,next)=>{
  const {id}=req.params
  fs.readFile(path.resolve("./users.json"),"utf-8",(error,data)=>{
    if(error){
      return res.status(500).json({message:"failed to read file"})
    }
    const users=JSON.parse(data)
    const matchedUser=users.find(user=>user.id==Number(id))
    if(matchedUser){
      return res.status(200).json({message:"Done",matchedUser})
    }
    return res.status(404).json({message:"User not found"})
  })
})

app.listen(port, () => {
  console.log(`server is running on port ${port}`);
});
