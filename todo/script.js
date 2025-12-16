
let taskData = {}

const todo = document.querySelector("#todo");
const progress = document.querySelector("#progress");
const done = document.querySelector("#done");
let dragElement = null;
const columns =  [todo,progress,done];
const addbtn = document.querySelector("#toggle_modal")
const modal = document.querySelector(".modal")
const modalBg = document.querySelector(".bg")
const addTaskBtn = document.querySelector("#add_task_btn")





function addTask(title,desc,column){
    const div =document.createElement("div");
    div.classList.add("task")
    div.setAttribute("draggable","true")

    div.innerHTML=`
        <h2>${title}</h2>
        <p>${desc}</p>
        <button>Delete</button>
    `;

    column.appendChild(div)
    div.addEventListener("drag",function(e){
        dragElement = div;
    })

    const deleteBtn = div.querySelector("button");
    deleteBtn.addEventListener("click",function(e){
        div.remove();
        updatetaskCount();
    })

    return div;
}


function updatetaskCount(){
     columns.forEach(col => {
            const tasks = col.querySelectorAll(".task")
            const count = col.querySelector(".right")

            count.innerHTML = tasks.length;


            taskData[col.id]=Array.from(tasks).map(t=>{
                return {
                    title:t.querySelector("h2").innerText,
                    desc:t.querySelector("p").innerText,
                }
            })
                localStorage.setItem("tasks",JSON.stringify(taskData));

            
        });     
}


if(localStorage.getItem("tasks")){
    const data = JSON.parse(localStorage.getItem("tasks"))

    for(const col in data){
        const column = document.querySelector(`#${col}`)
        data[col].forEach(task => {

        addTask(task.title,task.desc,column);

    });

        updatetaskCount();


    }
}

const tasks = document.querySelectorAll('.task');


tasks.forEach(task => {
    task.addEventListener("drag",function(e){
        dragElement = task;
    })

});


addDragOnColumn(todo);
addDragOnColumn(progress);
addDragOnColumn(done);

function addDragOnColumn(column){
    column.addEventListener("dragenter",function(e){
        e.preventDefault();
        column.classList.add("hover_over");
    });

    column.addEventListener("dragleave",function(e){
        e.preventDefault();
        column.classList.remove("hover_over");
    });


    column.addEventListener("dragover",function(e){
        e.preventDefault();
    })

    column.addEventListener("drop",function(e){
        e.preventDefault();

   
        column.appendChild(dragElement);
        column.classList.remove("hover_over");


        updatetaskCount();

       

    })


}



addbtn.addEventListener("click",function(e){
    modal.classList.toggle("active");    
})

modalBg.addEventListener("click",function(e){
    modal.classList.remove("active");    
})

addTaskBtn.addEventListener("click",function(e){

    const taskTitleInput = document.querySelector("#task_title_input").value
    const taskDescInput = document.querySelector("#task_description_input").value
    // modal.classList.remove("active");   
    
   addTask(taskTitleInput,taskDescInput,todo);

      document.querySelector("#task_title_input").value=""
     document.querySelector("#task_description_input").value=""

    modal.classList.remove("active")


    updatetaskCount();

})















