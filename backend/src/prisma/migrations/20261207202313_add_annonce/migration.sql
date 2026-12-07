-- CreateTable
CREATE TABLE "annonces" (
    "id" SERIAL NOT NULL,
    "actif" BOOLEAN NOT NULL DEFAULT false,
    "titre" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "dateDebut" TIMESTAMP(3),
    "dateFin" TIMESTAMP(3),
    "lienLabel" TEXT,
    "lienHref" TEXT,
    "modifieLe" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "annonces_pkey" PRIMARY KEY ("id")
);
