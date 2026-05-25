-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "colleges" (
    "id" SERIAL NOT NULL,
    "csv_id" INTEGER,
    "name" VARCHAR(255) NOT NULL,
    "location" VARCHAR(255) NOT NULL,
    "state" VARCHAR(100),
    "city" VARCHAR(100),
    "district" VARCHAR(100),
    "pin_code" VARCHAR(20),
    "rating" DECIMAL(3,1) DEFAULT 4.0,
    "fees" INTEGER NOT NULL,
    "avg_package" DECIMAL(6,2),
    "highest_package" DECIMAL(6,2),
    "description" TEXT,
    "image_url" TEXT,
    "website" TEXT,
    "established" INTEGER,
    "ownership" VARCHAR(50) NOT NULL,
    "stream" VARCHAR(50) NOT NULL,

    CONSTRAINT "colleges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "courses" (
    "id" SERIAL NOT NULL,
    "college_id" INTEGER,
    "name" VARCHAR(255) NOT NULL,
    "branch" VARCHAR(255) NOT NULL,
    "duration" VARCHAR(50) NOT NULL,
    "fees" INTEGER NOT NULL,
    "avg_package" DECIMAL(6,2),
    "highest_package" DECIMAL(6,2),

    CONSTRAINT "courses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reviews" (
    "id" SERIAL NOT NULL,
    "college_id" INTEGER,
    "user_name" VARCHAR(255) NOT NULL,
    "rating" DECIMAL(2,1) NOT NULL,
    "comment" TEXT NOT NULL,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "saved_colleges" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER,
    "college_id" INTEGER,
    "saved_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "saved_colleges_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMP(6) DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idx_colleges_ownership" ON "colleges"("ownership");

-- CreateIndex
CREATE INDEX "idx_colleges_state" ON "colleges"("state");

-- CreateIndex
CREATE INDEX "idx_colleges_stream" ON "colleges"("stream");

-- CreateIndex
CREATE INDEX "idx_courses_branch" ON "courses"("branch");

-- CreateIndex
CREATE INDEX "idx_courses_college_id" ON "courses"("college_id");

-- CreateIndex
CREATE UNIQUE INDEX "saved_colleges_user_id_college_id_key" ON "saved_colleges"("user_id", "college_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- AddForeignKey
ALTER TABLE "courses" ADD CONSTRAINT "courses_college_id_fkey" FOREIGN KEY ("college_id") REFERENCES "colleges"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_college_id_fkey" FOREIGN KEY ("college_id") REFERENCES "colleges"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "saved_colleges" ADD CONSTRAINT "saved_colleges_college_id_fkey" FOREIGN KEY ("college_id") REFERENCES "colleges"("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE "saved_colleges" ADD CONSTRAINT "saved_colleges_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION;


