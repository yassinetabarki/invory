import ProfileController from './ProfileController'
import SecurityController from './SecurityController'
import UnitController from './UnitController'
import ArchiveUnitController from './ArchiveUnitController'
import RestoreUnitController from './RestoreUnitController'
import MaterialCategoryController from './MaterialCategoryController'
import ArchiveMaterialCategoryController from './ArchiveMaterialCategoryController'
import RestoreMaterialCategoryController from './RestoreMaterialCategoryController'
import ProductCategoryController from './ProductCategoryController'
import ArchiveProductCategoryController from './ArchiveProductCategoryController'
import RestoreProductCategoryController from './RestoreProductCategoryController'
import ColourController from './ColourController'
import SizeController from './SizeController'
import LabelSettingsController from './LabelSettingsController'
import ProductionPhaseController from './ProductionPhaseController'
import ProductionPhaseOrderController from './ProductionPhaseOrderController'
const Settings = {
    ProfileController: Object.assign(ProfileController, ProfileController),
SecurityController: Object.assign(SecurityController, SecurityController),
UnitController: Object.assign(UnitController, UnitController),
ArchiveUnitController: Object.assign(ArchiveUnitController, ArchiveUnitController),
RestoreUnitController: Object.assign(RestoreUnitController, RestoreUnitController),
MaterialCategoryController: Object.assign(MaterialCategoryController, MaterialCategoryController),
ArchiveMaterialCategoryController: Object.assign(ArchiveMaterialCategoryController, ArchiveMaterialCategoryController),
RestoreMaterialCategoryController: Object.assign(RestoreMaterialCategoryController, RestoreMaterialCategoryController),
ProductCategoryController: Object.assign(ProductCategoryController, ProductCategoryController),
ArchiveProductCategoryController: Object.assign(ArchiveProductCategoryController, ArchiveProductCategoryController),
RestoreProductCategoryController: Object.assign(RestoreProductCategoryController, RestoreProductCategoryController),
ColourController: Object.assign(ColourController, ColourController),
SizeController: Object.assign(SizeController, SizeController),
LabelSettingsController: Object.assign(LabelSettingsController, LabelSettingsController),
ProductionPhaseController: Object.assign(ProductionPhaseController, ProductionPhaseController),
ProductionPhaseOrderController: Object.assign(ProductionPhaseOrderController, ProductionPhaseOrderController),
}

export default Settings