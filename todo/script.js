const todo = document.querySelector("#todo");
const progress = document.querySelector("#progress");
const done = document.querySelector("#done");


const tasks = document.querySelectorAll('.task');


tasks.forEach(task => {
    task.addEventListener("drag",function(e){
        console.log("f");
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


    })


}




















