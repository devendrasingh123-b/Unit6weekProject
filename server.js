const express=require("express");
const connectToDB = require("./configs/mongodb");
const UserRouter = require("./routes/userRoutes");
const TodoRouter = require("./routes/todoRoutes");
require("dotenv").config();
const app=express();


app.use(express.json())


connectToDB()


console.log(process.env.NAME)

app.get("/test", (req,res)=>{
    res.send("yes this is text rout hai bhai jo")
} )





/// User Router
app.use("/users", UserRouter)

//Todo Router
app.use("/todos", TodoRouter)




app.get("/login",(req,res)=>{
    console.log("bro this this some mistake you did ")
})

app.use((req,res)=>{
    res.status(404).json({msg:"bro this route is not found"})
})

app.listen(3000,()=>{
    console.log("server is noooo")
})
