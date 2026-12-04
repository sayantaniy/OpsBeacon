export class AppError extends Error{
    statusCode:Number;

    constructor(statusCode:number,message:string){
        super(message)
        this.statusCode=statusCode
    }
}