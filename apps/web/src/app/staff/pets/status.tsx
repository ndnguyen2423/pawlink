import { Tag } from "@repo/ui/tag";
import {
  isPubliclyVisible,
  type PetVisibilityFacts,
} from "../../../modules/pet/domain/public-pet";

const labels = {
  Draft: "Bản nháp",
  Hidden: "Đã ẩn",
  Published: "Đã đăng",
  "Not Ready": "Chưa sẵn sàng",
  Available: "Sẵn sàng",
  "On Hold": "Đang được giữ",
  Adopted: "Đã được nhận nuôi",
};
export function PetStatus({ pet }: { pet: PetVisibilityFacts }) {
  return (
    <div className="pl-row" style={{ marginBlock: 10 }}>
      <Tag>{labels[pet.availability]}</Tag>
      <Tag>{labels[pet.listingStatus]}</Tag>
      <strong>
        {isPubliclyVisible(pet) ? "Đang công khai" : "Không công khai"}
      </strong>
    </div>
  );
}
