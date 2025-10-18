import { IsString, Length } from "class-validator";

export class GetEncryptDataInput {
    @IsString()
    @Length(0, 2000)
    payload: string;
}

export class GetDecryptDataInput {
    @IsString()
    data1: string
    @IsString()
    data2: string
}
