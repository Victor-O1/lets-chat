import mongoose, { Document } from "mongoose";
export interface Iuser extends Document {
    name: string;
    email: string;
    password: string;
    pic: string;
}
export declare const User: mongoose.Model<Iuser, {}, {}, {}, mongoose.Document<unknown, {}, Iuser, {}, {}> & Iuser & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=user.d.ts.map