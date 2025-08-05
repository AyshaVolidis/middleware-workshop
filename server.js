const path = require("path");
const express = require("express");
const querystring=require('querystring')
const morgan = require("morgan");

const app = express();

app.set("port", process.env.PORT || 3000);

// STEP1: create a logger middleware to log millisecond timestamp before any request
app.use((req, res, next) => {
  console.log(Date.now())
  next()
});

// STEP2: create a middleware to catch request data and modify on request object
app.use((req, res, next) => {
  if (req.method !== 'POST') return next();
  let allData=''
  req.setEncoding("utf8");

  req.on('data',(chunck)=>{
    allData+=chunck
  })
  req.on('end',()=>{
    const params = new URLSearchParams(allData);
    const name = params.get("name");
    const email = params.get("email");
    req.body={name,email}
    next()
  })
  
});

// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// STEP4: use morgan as a third party middleware
app.use(
  morgan("dev")
);

app.use(express.static(path.join(__dirname, "public")));

app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});

app.post("/login", (req, res,next) => {
  /* from here try to get data from request.body, try to modify the request object in separate middleware,
   So I can reach body here */
  // const { body } = req;
  // console.log(body);
  // res.redirect("/");
  req.user={
    name:req.body.name,
    email:req.body.email
  }
  next()
});

app.use((req,res,next)=>{
  if(req.user&&req.user.name){
    console.log(`Hello, ${req.user.name}`)
    res.redirect("/")
  }else{
    console.log('Not authorized')
    res.status('401').end("Not authorized")
  }
})


app.listen(app.get("port"), () => {
  console.log(`http://localhost:${app.get("port")}`);
});
