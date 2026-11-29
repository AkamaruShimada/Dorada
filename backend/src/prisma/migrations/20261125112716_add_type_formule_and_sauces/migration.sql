-- CreateEnum
CREATE TYPE "TypeFormule" AS ENUM ('FORMULE', 'BOX');

-- DropIndex
DROP INDEX "formules_actif_idx";

-- AlterTable
ALTER TABLE "formules" ADD COLUMN     "type" "TypeFormule" NOT NULL DEFAULT 'FORMULE';

-- CreateTable
CREATE TABLE "sauces" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "description" TEXT,
    "sansGluten" BOOLEAN NOT NULL DEFAULT false,
    "prixHt" DECIMAL(10,2) NOT NULL,
    "tauxTva" DECIMAL(4,2) NOT NULL DEFAULT 5.5,
    "supplementFormuleTtc" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "image_url" TEXT,

    CONSTRAINT "sauces_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "commande_sauces" (
    "id" SERIAL NOT NULL,
    "commandeId" INTEGER NOT NULL,
    "sauceId" INTEGER NOT NULL,
    "quantite" INTEGER NOT NULL,
    "nomFige" TEXT NOT NULL,
    "prixUnitaireHt" DECIMAL(10,2) NOT NULL,
    "tauxTva" DECIMAL(4,2) NOT NULL,
    "supplementTtc" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "totalHt" DECIMAL(10,2) NOT NULL,
    "totalTva" DECIMAL(10,2) NOT NULL,
    "totalTtc" DECIMAL(10,2) NOT NULL,
    "commandeFormuleId" INTEGER,

    CONSTRAINT "commande_sauces_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "sauces_actif_idx" ON "sauces"("actif");

-- CreateIndex
CREATE INDEX "commande_sauces_commandeId_idx" ON "commande_sauces"("commandeId");

-- CreateIndex
CREATE INDEX "commande_sauces_commandeFormuleId_idx" ON "commande_sauces"("commandeFormuleId");

-- CreateIndex
CREATE INDEX "formules_actif_type_idx" ON "formules"("actif", "type");

-- AddForeignKey
ALTER TABLE "commande_sauces" ADD CONSTRAINT "commande_sauces_commandeId_fkey" FOREIGN KEY ("commandeId") REFERENCES "commandes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commande_sauces" ADD CONSTRAINT "commande_sauces_sauceId_fkey" FOREIGN KEY ("sauceId") REFERENCES "sauces"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "commande_sauces" ADD CONSTRAINT "commande_sauces_commandeFormuleId_fkey" FOREIGN KEY ("commandeFormuleId") REFERENCES "commande_formules"("id") ON DELETE CASCADE ON UPDATE CASCADE;
